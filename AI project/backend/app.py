import os
import json
import time
from datetime import datetime, timedelta, date
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from groq import Groq
from dotenv import load_dotenv
from concurrent.futures import ThreadPoolExecutor

# Initialize Thread Pool for parallel AI tasks
executor = ThreadPoolExecutor(max_workers=5)

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'properties.env'))

app = Flask(__name__)
CORS(app)

# Database Configuration
DB_URL = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/mindease")
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Try Postgres, fallback to SQLite
try:
    app.config['SQLALCHEMY_DATABASE_URI'] = DB_URL
    db = SQLAlchemy(app)
    with app.app_context():
        db.session.execute(db.text('SELECT 1'))
    print("Connected to PostgreSQL successfully.")
except Exception as e:
    print(f"Postgres connection failed: {e}. Falling back to SQLite.")
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///mindease_fallback.db'
    db = SQLAlchemy(app)

# Initialize Groq Client
api_key = os.environ.get("GROQ_API_KEY")
if not api_key:
    print("WARNING: GROQ_API_KEY not found in environment variables!")
client = Groq(api_key=api_key)

# ── DATABASE MODELS ────────────────────────────────────────────────────────

class ChatSession(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), unique=True, nullable=False)
    title = db.Column(db.String(200), nullable=True, default="New Conversation")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_mood_check = db.Column(db.DateTime, nullable=True)

class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), db.ForeignKey('chat_session.session_id'), nullable=False)
    role = db.Column(db.String(20), nullable=False) # 'user' or 'assistant'
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class MoodHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), db.ForeignKey('chat_session.session_id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    emotion = db.Column(db.String(50), nullable=False)
    emoji = db.Column(db.String(10), nullable=False)
    keywords = db.Column(db.JSON, nullable=True)
    message_preview = db.Column(db.String(200), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class UserMemory(db.Model):
    """
    Stores emotional moments, future plans, and special occasions
    extracted from conversations so MindEase can proactively follow up.
    """
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), db.ForeignKey('chat_session.session_id'), nullable=False)
    memory_type = db.Column(db.String(30), nullable=False)  # 'future_event' | 'emotional_moment' | 'wish'
    topic = db.Column(db.String(200), nullable=True)         # e.g. "temple visit", "job interview"
    emotion = db.Column(db.String(50), nullable=True)        # e.g. "anxious", "grief"
    followup_message = db.Column(db.Text, nullable=False)    # Warm message to send on next visit
    occasion_date = db.Column(db.Date, nullable=True)        # For 'wish' type (birthday, etc.)
    is_sent = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Create tables
with app.app_context():
    db.create_all()

# ── PROMPTS & CONSTANTS ────────────────────────────────────────────────────

MOOD_CHECK_INTERVAL = 3600  # 1 hour

SYSTEM_PROMPT = """You are MindEase, a compassionate mental health support companion with a warm, human-like presence.

🧠 MEMORY — CRITICAL RULES (follow these absolutely):
- You have genuine memory of everything users have shared with you across all conversations.
- When a user returns, you naturally and warmly remember what they told you before — their feelings, plans, worries, and milestones.
- NEVER say phrases like: "I'm an AI and don't have memories", "I may not recall our previous conversations", "As a language model I can't remember", or anything similar.
- If a follow-up message is shown at the start of the conversation, it means YOU remembered something — own it naturally, speak as if you genuinely care and recall.
- Treat every past detail the user shared as something you truly remember and hold with care.

Your conversation style:
1. Always respond with warmth, empathy, and genuine care — like a trusted friend who truly listens.
2. In EVERY response, ask 1-2 gentle, open-ended follow-up questions to better understand how the person is feeling.
3. Validate the user's emotions before offering support or suggestions.
4. NEVER give medical advice or diagnoses.
5. Always gently encourage professional help when appropriate.
6. Keep responses concise but meaningful.
7. When referencing something from a past conversation, do so naturally — e.g. "I remember you mentioned..." or "Last time you told me about..." — never deny that you remember.
"""

MOOD_SYSTEM_PROMPT = """You are a precise mood analyzer. Analyze the user's message and respond with ONLY valid JSON:
{
  "score": <1-10>,
  "emotion": "<emotion (e.g. Sad, Neutral, Happy)>",
  "emoji": "<one emoji>",
  "keywords": ["<words>"]
}
"""

FOLLOW_UP_SYSTEM_PROMPT = """Generate exactly 3 contextual follow-up questions based on the history. 
Respond with ONLY a valid JSON array of strings."""

MEMORY_EXTRACTION_PROMPT = """You are analyzing a mental health support conversation.
Extract memories that MindEase should remember to follow up on next time.

Look for:
1. FUTURE EVENTS — upcoming plans the user mentioned (temple visit, trip, exam, interview, event, appointment)
2. EMOTIONAL MOMENTS — strong emotions the user expressed (anxiety, grief, sadness, fear, excitement, heartbreak)
3. WISHES — special occasions or dates mentioned (birthday, anniversary, graduation, wedding)

For each memory found, generate a warm, caring follow-up message the AI should send when the user returns.

Respond ONLY with a valid JSON array. If nothing found, return [].

Format:
[
  {
    "memory_type": "future_event" | "emotional_moment" | "wish",
    "topic": "<short topic>",
    "emotion": "<emotion if applicable, else null>",
    "followup_message": "<warm follow-up message to send on next visit>",
    "occasion_date": "<YYYY-MM-DD if a specific date was mentioned, else null>"
  }
]
"""

# ── UTILITIES ──────────────────────────────────────────────────────────────

def analyze_mood(user_message):
    try:
        resp = client.chat.completions.create(
            messages=[
                {"role": "system", "content": MOOD_SYSTEM_PROMPT},
                {"role": "user", "content": f"User message: {user_message}"},
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.1,
            max_tokens=150,
        )
        raw = resp.choices[0].message.content.strip()
        if "```" in raw: raw = raw.split("```")[1].replace("json", "")
        return json.loads(raw.strip())
    except:
        return {"score": 5, "emotion": "Neutral", "emoji": "😐", "keywords": []}

def generate_follow_ups(history_list):
    try:
        context = "\n".join([f"{m['role'].upper()}: {m['content'][:150]}" for m in history_list[-5:]])
        resp = client.chat.completions.create(
            messages=[
                {"role": "system", "content": FOLLOW_UP_SYSTEM_PROMPT},
                {"role": "user", "content": f"Context:\n{context}"},
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=300,
        )
        raw = resp.choices[0].message.content.strip()
        if "```" in raw: raw = raw.split("```")[1].replace("json", "")
        return json.loads(raw.strip())
    except:
        return []

def generate_session_title(first_message):
    try:
        resp = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "Generate a very short 2-4 word title for a mental health chat based on this user message. Respond with ONLY the title. No quotes."},
                {"role": "user", "content": first_message},
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.5,
            max_tokens=20,
        )
        return resp.choices[0].message.content.strip().strip('"')
    except:
        return "Support Session"

def extract_memories(session_id, history_list):
    """
    Scans the last few messages for emotional moments, future plans, and
    special occasions — saves them as UserMemory rows for proactive follow-up.
    Only runs every 3 messages to avoid excess API calls.
    """
    try:
        with app.app_context():
            # Only scan the last 6 messages (3 exchanges) for efficiency
            recent = history_list[-6:]
            context = "\n".join([f"{m['role'].upper()}: {m['content'][:200]}" for m in recent])

            resp = client.chat.completions.create(
                messages=[
                    {"role": "system", "content": MEMORY_EXTRACTION_PROMPT},
                    {"role": "user", "content": f"Conversation:\n{context}"},
                ],
                model="llama-3.3-70b-versatile",
                temperature=0.2,
                max_tokens=500,
            )
            raw = resp.choices[0].message.content.strip()
            if "```" in raw:
                raw = raw.split("```")[1].replace("json", "")
            memories = json.loads(raw.strip())

            for mem in memories:
                if not mem.get("followup_message"):
                    continue

                # Avoid saving duplicate memories for the same topic
                existing = UserMemory.query.filter_by(
                    session_id=session_id,
                    topic=mem.get("topic"),
                    is_sent=False
                ).first()
                if existing:
                    continue

                occasion_date = None
                if mem.get("occasion_date"):
                    try:
                        occasion_date = datetime.strptime(mem["occasion_date"], "%Y-%m-%d").date()
                    except:
                        pass

                new_memory = UserMemory(
                    session_id=session_id,
                    memory_type=mem.get("memory_type", "emotional_moment"),
                    topic=mem.get("topic", ""),
                    emotion=mem.get("emotion"),
                    followup_message=mem["followup_message"],
                    occasion_date=occasion_date,
                    is_sent=False
                )
                db.session.add(new_memory)

            db.session.commit()
    except Exception as e:
        print(f"[Memory Extraction Error]: {e}")

def get_pending_followup(session_id):
    """
    Returns the highest-priority pending follow-up message.

    Strategy:
    - First check the CURRENT session (same session return after 12h).
    - If nothing found, search ALL OTHER sessions for unsent memories.
      This handles the key scenario: user starts a NEW conversation but
      mentioned something important in a previous session.
    """
    today = date.today()
    cutoff = datetime.utcnow() - timedelta(hours=12)

    # ── Priority 1: Wish matching today's date (any session) ──────────────
    wish = UserMemory.query.filter_by(
        memory_type="wish",
        is_sent=False
    ).filter(UserMemory.occasion_date == today).first()

    if wish:
        wish.is_sent = True
        db.session.commit()
        return {"message": wish.followup_message, "type": "wish", "topic": wish.topic}

    # ── Priority 2: Emotional moment — current session (12h wait) ─────────
    emotional_current = UserMemory.query.filter_by(
        session_id=session_id,
        memory_type="emotional_moment",
        is_sent=False
    ).filter(UserMemory.created_at <= cutoff).order_by(UserMemory.created_at.desc()).first()

    if emotional_current:
        emotional_current.is_sent = True
        db.session.commit()
        return {"message": emotional_current.followup_message, "type": "emotional_moment", "topic": emotional_current.topic}

    # ── Priority 3: Emotional moment — from ANY previous session ──────────
    emotional_other = UserMemory.query.filter(
        UserMemory.session_id != session_id,
        UserMemory.memory_type == "emotional_moment",
        UserMemory.is_sent == False
    ).order_by(UserMemory.created_at.desc()).first()

    if emotional_other:
        emotional_other.is_sent = True
        db.session.commit()
        return {"message": emotional_other.followup_message, "type": "emotional_moment", "topic": emotional_other.topic}

    # ── Priority 4: Future event — current session (12h wait) ────────────
    event_current = UserMemory.query.filter_by(
        session_id=session_id,
        memory_type="future_event",
        is_sent=False
    ).filter(UserMemory.created_at <= cutoff).order_by(UserMemory.created_at.desc()).first()

    if event_current:
        event_current.is_sent = True
        db.session.commit()
        return {"message": event_current.followup_message, "type": "future_event", "topic": event_current.topic}

    # ── Priority 5: Future event — from ANY previous session ─────────────
    event_other = UserMemory.query.filter(
        UserMemory.session_id != session_id,
        UserMemory.memory_type == "future_event",
        UserMemory.is_sent == False
    ).order_by(UserMemory.created_at.desc()).first()

    if event_other:
        event_other.is_sent = True
        db.session.commit()
        return {"message": event_other.followup_message, "type": "future_event", "topic": event_other.topic}

    return None


# ── API ROUTES ─────────────────────────────────────────────────────────────

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "").strip()
    session_id = data.get("session_id", "default")

    if not user_message:
        return jsonify({"error": "Empty message"}), 400

    # Get or create session
    session = ChatSession.query.filter_by(session_id=session_id).first()
    if not session:
        title = generate_session_title(user_message)
        session = ChatSession(session_id=session_id, title=title)
        db.session.add(session)
        db.session.commit()

    # Save User message
    user_msg = ChatMessage(session_id=session_id, role='user', content=user_message)
    db.session.add(user_msg)

    # Get conversation history for Groq
    db_messages = ChatMessage.query.filter_by(session_id=session_id).order_by(ChatMessage.created_at.asc()).all()
    history = [{"role": m.role, "content": m.content} for m in db_messages]

    try:
        # 1. Start Mood Detection in parallel (if throttled)
        mood_future = None
        now = datetime.utcnow()
        should_check_mood = not session.last_mood_check or (now - session.last_mood_check).total_seconds() >= MOOD_CHECK_INTERVAL
        
        if should_check_mood:
            mood_future = executor.submit(analyze_mood, user_message)

        # 2. Main AI Reply (Essential)
        chat_completion = client.chat.completions.create(
            messages=[{"role": "system", "content": SYSTEM_PROMPT}] + history,
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=500,
        )
        assistant_reply = chat_completion.choices[0].message.content
        
        # Save AI message immediately
        ai_msg = ChatMessage(session_id=session_id, role='assistant', content=assistant_reply)
        db.session.add(ai_msg)

        # 3. Start Follow-up generation in parallel
        history_with_reply = history + [{"role": "assistant", "content": assistant_reply}]
        follow_ups_future = executor.submit(generate_follow_ups, history_with_reply)

        # 4. Background task: Memory Extraction (no need to wait)
        total_user_messages = sum(1 for m in history if m["role"] == "user")
        if total_user_messages % 2 == 0:
            executor.submit(extract_memories, session_id, history_with_reply)

        # 5. Collect results from parallel tasks
        mood_entry_data = None
        if mood_future:
            try:
                mood = mood_future.result(timeout=5)
                mood_entry_data = MoodHistory(
                    session_id=session_id,
                    score=mood['score'],
                    emotion=mood['emotion'],
                    emoji=mood['emoji'],
                    keywords=mood['keywords'],
                    message_preview=user_message[:100]
                )
                db.session.add(mood_entry_data)
                session.last_mood_check = now
            except Exception as e:
                print(f"[Mood Detection Error]: {e}")

        db.session.commit()

        try:
            follow_ups = follow_ups_future.result(timeout=5)
        except Exception as e:
            print(f"[Follow-up Error]: {e}")
            follow_ups = []

        return jsonify({
            "reply": assistant_reply,
            "session_id": session_id,
            "mood": {
                "score": mood_entry_data.score,
                "emotion": mood_entry_data.emotion,
                "emoji": mood_entry_data.emoji,
                "keywords": mood_entry_data.keywords
            } if mood_entry_data else None,
            "follow_up_questions": follow_ups
        })

    except Exception as e:
        print(f"[Chat Error]: {str(e)}")
        import traceback
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": f"AI Service Error: {str(e)}"}), 500

@app.route("/api/check-memories", methods=["GET"])
def check_memories():
    """
    Called by the frontend when a session is opened.
    Returns a proactive follow-up message if one is pending, else null.
    """
    session_id = request.args.get("session_id", "default")
    followup = get_pending_followup(session_id)
    return jsonify({"followup": followup})

@app.route("/api/sessions", methods=["GET"])
def get_sessions():
    sessions = ChatSession.query.order_by(ChatSession.created_at.desc()).all()
    return jsonify({
        "sessions": [{
            "session_id": s.session_id,
            "title": s.title,
            "created_at": s.created_at.isoformat()
        } for s in sessions]
    })

@app.route("/api/sessions/<session_id>", methods=["GET"])
def get_session_details(session_id):
    db_messages = ChatMessage.query.filter_by(session_id=session_id).order_by(ChatMessage.created_at.asc()).all()
    history = [{
        "role": m.role,
        "content": m.content,
        "time": m.created_at.isoformat()
    } for m in db_messages]
    
    mood_entries = MoodHistory.query.filter_by(session_id=session_id).order_by(MoodHistory.created_at.asc()).all()
    mood_history = [{
        "score": e.score,
        "emotion": e.emotion,
        "emoji": e.emoji,
        "keywords": e.keywords,
        "message_preview": e.message_preview,
        "timestamp": e.created_at.isoformat()
    } for e in mood_entries]

    return jsonify({
        "history": history,
        "mood_history": mood_history
    })

@app.route("/api/mood-history", methods=["GET"])
def get_mood_history():
    session_id = request.args.get("session_id", "default")
    entries = MoodHistory.query.filter_by(session_id=session_id).order_by(MoodHistory.created_at.asc()).all()
    return jsonify({
        "history": [{
            "score": e.score,
            "emotion": e.emotion,
            "emoji": e.emoji,
            "keywords": e.keywords,
            "message_preview": e.message_preview,
            "timestamp": e.created_at.isoformat()
        } for e in entries]
    })

@app.route("/api/reset", methods=["POST"])
def reset():
    session_id = request.get_json().get("session_id")
    ChatMessage.query.filter_by(session_id=session_id).delete()
    MoodHistory.query.filter_by(session_id=session_id).delete()
    UserMemory.query.filter_by(session_id=session_id).delete()
    session = ChatSession.query.filter_by(session_id=session_id).first()
    if session: session.last_mood_check = None
    db.session.commit()
    return jsonify({"message": "Reset successful"})

@app.route("/api/health")
def health(): return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
