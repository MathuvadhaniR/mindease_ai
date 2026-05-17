import { useState, useRef, useEffect, useCallback } from 'react';
import './index.css';

const API_BASE = 'http://localhost:5000/api';
const generateId = () => `session_${Date.now()}`;

const SUGGESTIONS = [
  { icon: '💬', text: "I've been feeling really low lately and don't know what to do." },
  { icon: '🌱', text: "Can you help me build a positive daily routine?" },
  { icon: '😰', text: "I'm struggling with anxiety. Can you help me calm down?" },
  { icon: '🤝', text: "I want to talk to someone about my feelings." },
];

const MOOD_COLORS = {
  Distressed: '#ef4444',
  'Very Sad': '#f87171',
  Sad: '#f97316',
  Anxious: '#fb923c',
  Stressed: '#eab308',
  Neutral: '#94a3b8',
  Calm: '#34d399',
  Content: '#10b981',
  Happy: '#8b5cf6',
  Joyful: '#a78bfa',
};

const MOOD_BG = {
  Distressed: 'rgba(239,68,68,0.12)',
  'Very Sad': 'rgba(248,113,113,0.12)',
  Sad: 'rgba(249,115,22,0.12)',
  Anxious: 'rgba(251,146,60,0.12)',
  Stressed: 'rgba(234,179,8,0.12)',
  Neutral: 'rgba(148,163,184,0.1)',
  Calm: 'rgba(52,211,153,0.12)',
  Content: 'rgba(16,185,129,0.12)',
  Happy: 'rgba(139,92,246,0.12)',
  Joyful: 'rgba(167,139,250,0.12)',
};

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getMoodColor(emotion) {
  return MOOD_COLORS[emotion] || '#94a3b8';
}

function getMoodBg(emotion) {
  return MOOD_BG[emotion] || 'rgba(148,163,184,0.1)';
}

function getScoreLabel(score) {
  if (score <= 2) return 'Distressed';
  if (score <= 4) return 'Low';
  if (score <= 6) return 'Moderate';
  if (score <= 8) return 'Good';
  return 'Excellent';
}

// ── Follow-Up Questions Component ─────────────────────────────────────────
function FollowUpQuestions({ questions, onSelect, isLatest }) {
  if (!questions || questions.length === 0) return null;
  return (
    <div className={`followup-questions ${isLatest ? 'followup-latest' : 'followup-past'}`}>
      <div className="followup-label">
        <span className="followup-label-icon">💡</span>
        Suggested questions — tap to continue
      </div>
      <div className="followup-chips">
        {questions.map((q, i) => (
          <button
            key={i}
            className="followup-chip"
            onClick={() => isLatest && onSelect(q)}
            disabled={!isLatest}
            title={isLatest ? q : 'Only the latest suggestions are active'}
          >
            <span className="followup-chip-num">{i + 1}</span>
            <span className="followup-chip-text">{q}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Mood Gauge (circular SVG) ──────────────────────────────────────────────
function MoodGauge({ score, emotion }) {
  const radius = 70;
  const stroke = 10;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const progress = (score / 10) * circumference;
  const color = getMoodColor(emotion);

  return (
    <div className="mood-gauge-wrap">
      <svg height={radius * 2} width={radius * 2} className="mood-gauge-svg">
        {/* Track */}
        <circle
          stroke="rgba(255,255,255,0.06)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress */}
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease', filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="mood-gauge-center">
        <div className="mood-gauge-score" style={{ color }}>{score}</div>
        <div className="mood-gauge-label">/10</div>
      </div>
    </div>
  );
}

// ── Mood Tracker View ─────────────────────────────────────────────────────
function MoodTrackerView({ moodHistory }) {
  const latestMood = moodHistory.length > 0 ? moodHistory[moodHistory.length - 1] : null;
  const avgScore = moodHistory.length > 0
    ? Math.round(moodHistory.reduce((a, m) => a + m.score, 0) / moodHistory.length)
    : 0;

  // Last 7 entries for trend bar chart
  const recent = moodHistory.slice(-8);

  return (
    <div className="mood-view">
      {/* Header */}
      <div className="mood-view-header">
        <h2 className="mood-view-title">📊 Mood Tracker</h2>
        <p className="mood-view-subtitle">Your emotional journey, visualized in real-time</p>
      </div>

      {moodHistory.length === 0 ? (
        <div className="mood-empty">
          <div className="mood-empty-icon">💬</div>
          <h3>No data yet</h3>
          <p>Start chatting and your mood will be automatically analyzed and tracked here.</p>
        </div>
      ) : (
        <>
          {/* Current mood card */}
          <div
            className="mood-current-card"
            style={{ background: getMoodBg(latestMood.emotion), borderColor: getMoodColor(latestMood.emotion) + '44' }}
          >
            <div className="mood-current-left">
              <div className="mood-current-label">Current Mood</div>
              <div className="mood-current-emotion" style={{ color: getMoodColor(latestMood.emotion) }}>
                {latestMood.emoji} {latestMood.emotion}
              </div>
              {latestMood.keywords?.length > 0 && (
                <div className="mood-keywords">
                  {latestMood.keywords.map(k => (
                    <span key={k} className="mood-keyword-chip">{k}</span>
                  ))}
                </div>
              )}
            </div>
            <MoodGauge score={latestMood.score} emotion={latestMood.emotion} />
          </div>

          {/* Stats row */}
          <div className="mood-stats-row">
            <div className="mood-stat-card">
              <div className="mood-stat-value">{moodHistory.length}</div>
              <div className="mood-stat-label">Check-ins</div>
            </div>
            <div className="mood-stat-card">
              <div className="mood-stat-value" style={{ color: getMoodColor(getScoreToEmotion(avgScore)) }}>
                {avgScore}
              </div>
              <div className="mood-stat-label">Avg Score</div>
            </div>
            <div className="mood-stat-card">
              <div className="mood-stat-value">{getScoreLabel(avgScore)}</div>
              <div className="mood-stat-label">Overall</div>
            </div>
          </div>

          {/* Trend bars */}
          {recent.length > 1 && (
            <div className="mood-trend-section">
              <div className="mood-section-title">Mood Trend</div>
              <div className="mood-bars">
                {recent.map((m, i) => (
                  <div key={i} className="mood-bar-col">
                    <div className="mood-bar-wrap">
                      <div
                        className="mood-bar-fill"
                        style={{
                          height: `${(m.score / 10) * 100}%`,
                          background: getMoodColor(m.emotion),
                          boxShadow: `0 0 10px ${getMoodColor(m.emotion)}60`,
                        }}
                        title={`${m.emotion}: ${m.score}/10`}
                      />
                    </div>
                    <div className="mood-bar-emoji">{m.emoji}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="mood-timeline-section">
            <div className="mood-section-title">Session Timeline</div>
            <div className="mood-timeline">
              {[...moodHistory].reverse().map((m, i) => (
                <div key={i} className="mood-timeline-item">
                  <div
                    className="mood-timeline-dot"
                    style={{ background: getMoodColor(m.emotion), boxShadow: `0 0 8px ${getMoodColor(m.emotion)}` }}
                  />
                  <div className="mood-timeline-body">
                    <div className="mood-tl-emotion" style={{ color: getMoodColor(m.emotion) }}>
                      {m.emoji} {m.emotion}
                      <span className="mood-tl-score">  {m.score}/10</span>
                    </div>
                    <div className="mood-tl-preview">"{m.message_preview}{m.message_preview.length >= 80 ? '…' : ''}"</div>
                    {m.keywords?.length > 0 && (
                      <div className="mood-tl-keywords">
                        {m.keywords.map(k => <span key={k} className="mood-keyword-chip small">{k}</span>)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function getScoreToEmotion(score) {
  if (score <= 2) return 'Distressed';
  if (score <= 3) return 'Very Sad';
  if (score <= 4) return 'Sad';
  if (score <= 5) return 'Neutral';
  if (score <= 6) return 'Calm';
  if (score <= 7) return 'Content';
  if (score <= 8) return 'Happy';
  return 'Joyful';
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentView, setCurrentView] = useState('chat'); // 'chat' | 'mood'
  const [moodHistory, setMoodHistory] = useState([]);
  const [currentMood, setCurrentMood] = useState(null);
  const [sessionId, setSessionId] = useState(generateId());
  const [sessions, setSessions] = useState([]);
  
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  // ── Memory Follow-Up ─────────────────────────────────────────────────────
  const checkMemories = useCallback(async (sid) => {
    try {
      const res = await fetch(`${API_BASE}/check-memories?session_id=${sid}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.followup) {
        // Inject the proactive AI message as the first message in the chat
        setMessages(prev => [
          {
            role: 'bot',
            content: data.followup.message,
            time: new Date(),
            followUpQuestions: [],
            isMemoryFollowUp: true,
          },
          ...prev,
        ]);
      }
    } catch (err) {
      console.error('Memory check failed:', err);
    }
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Check memories when the app first loads (for the default session)
  useEffect(() => {
    checkMemories(sessionId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const sendMessage = useCallback(async (text) => {
    const userText = (text || input).trim();
    if (!userText || isLoading) return;

    setInput('');
    setError('');
    if (currentView !== 'chat') setCurrentView('chat');

    const userMsg = { role: 'user', content: userText, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const isNewSession = !sessions.some(s => s.session_id === sessionId);
      
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, session_id: sessionId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong.');
      }

      const data = await res.json();

      setMessages(prev => [...prev, {
        role: 'bot',
        content: data.reply,
        time: new Date(),
        followUpQuestions: data.follow_up_questions || [],
      }]);

      // Update mood
      if (data.mood) {
        setCurrentMood(data.mood);
        setMoodHistory(prev => [...prev, data.mood]);
      }

      if (isNewSession) fetchSessions(); // Refresh list to show new title
    } catch (err) {
      setError(err.message || 'Could not reach the server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, currentView]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleReset = async () => {
    try {
      await fetch(`${API_BASE}/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });
    } catch (_) {}
    setSessionId(generateId());
    setMessages([]);
    setMoodHistory([]);
    setCurrentMood(null);
    setError('');
    setCurrentView('chat');
    fetchSessions();
  };

  const loadSession = async (sid) => {
    if (sid === sessionId) return;
    setIsLoading(true);
    setError('');
    setSessionId(sid);
    setCurrentView('chat');

    try {
      const res = await fetch(`${API_BASE}/sessions/${sid}`);
      if (!res.ok) throw new Error('Failed to load session');
      const data = await res.json();
      
      setMessages(data.history.map(m => ({
        ...m,
        time: new Date(m.time)
      })));
      
      setMoodHistory(data.mood_history.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
      })));

      if (data.mood_history.length > 0) {
        setCurrentMood(data.mood_history[data.mood_history.length - 1]);
      } else {
        setCurrentMood(null);
      }

      // After loading history, check for pending memory follow-ups
      await checkMemories(sid);
    } catch (err) {
      setError('Could not load session history.');
    } finally {
      setIsLoading(false);
    }
  };


  const navItems = [
    { id: 'chat', icon: '💬', label: 'Chat Support' },
    { id: 'mood', icon: '📊', label: 'Mood Tracker' },
  ];

  const extraItems = [
    { icon: '🧘', label: 'Mindfulness' },
    { icon: '📖', label: 'Journaling Tips' },
    { icon: '📞', label: 'Crisis Hotlines' },
  ];

  return (
    <div className="app">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🧠</div>
          <div>
            <div className="sidebar-logo-text">MindEase</div>
            <div className="sidebar-logo-sub">AI Companion</div>
          </div>
        </div>

        <button className="sidebar-new-chat" onClick={handleReset}>＋ &nbsp;New Session</button>

        <div className="sidebar-section-label">Navigation</div>
        {navItems.map(({ id, icon, label }) => (
          <button
            key={id}
            id={`nav-${id}`}
            className={`sidebar-btn ${currentView === id ? 'active' : ''}`}
            onClick={() => setCurrentView(id)}
          >
            <span className="btn-icon">{icon}</span>
            {label}
            {id === 'mood' && moodHistory.length > 0 && (
              <span className="mood-badge">{moodHistory.length}</span>
            )}
          </button>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>History</div>
        <div className="sidebar-history-list">
          {sessions.map((s) => (
            <button
              key={s.session_id}
              className={`sidebar-history-btn ${sessionId === s.session_id ? 'active' : ''}`}
              onClick={() => loadSession(s.session_id)}
            >
              <span className="history-icon">📜</span>
              <div className="history-info">
                <div className="history-title">{s.title}</div>
                <div className="history-date">
                  {new Date(s.created_at).toLocaleDateString()}
                </div>
              </div>
            </button>
          ))}
          {sessions.length === 0 && (
            <div className="history-empty">No past chats yet</div>
          )}
        </div>

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>More</div>

        {/* Current mood in sidebar */}
        {currentMood && (
          <div className="sidebar-mood-mini" style={{ borderColor: getMoodColor(currentMood.emotion) + '55' }}>
            <div className="sidebar-mood-mini-title">Current Mood</div>
            <div className="sidebar-mood-mini-body">
              <span className="sidebar-mood-emoji">{currentMood.emoji}</span>
              <div>
                <div style={{ color: getMoodColor(currentMood.emotion), fontWeight: 600, fontSize: 13 }}>
                  {currentMood.emotion}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{currentMood.score}/10</div>
              </div>
            </div>
            <div className="sidebar-mood-bar-track">
              <div
                className="sidebar-mood-bar-fill"
                style={{ width: `${currentMood.score * 10}%`, background: getMoodColor(currentMood.emotion) }}
              />
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <div className="sidebar-model-badge">
            <div className="model-dot" />
            <div>
              <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 12 }}>Llama 3.3 70B</div>
              <div style={{ fontSize: 10, marginTop: 1 }}>via Groq · Ultra-fast</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="chat-area">
        {/* Header */}
        <header className="chat-header">
          <div className="chat-header-left">
            <div className="chat-header-avatar">
              {currentView === 'mood' ? '📊' : '🧠'}
            </div>
            <div className="chat-header-info">
              <h1>{currentView === 'mood' ? 'Mood Tracker' : 'MindEase AI'}</h1>
              <p>
                {currentView === 'mood'
                  ? `${moodHistory.length} mood check-in${moodHistory.length !== 1 ? 's' : ''} this session`
                  : 'Compassionate mental health support • Always here for you'}
              </p>
            </div>
          </div>
          <div className="chat-header-actions">
            {currentMood && currentView === 'chat' && (
              <button
                className="header-mood-pill"
                id="header-mood-pill"
                style={{ borderColor: getMoodColor(currentMood.emotion) + '66', color: getMoodColor(currentMood.emotion) }}
                onClick={() => setCurrentView('mood')}
                title="View mood tracker"
              >
                {currentMood.emoji} {currentMood.emotion}
              </button>
            )}
            <button className="header-action-btn" onClick={handleReset} title="Clear conversation">🗑️</button>
          </div>
        </header>

        {/* Views */}
        {currentView === 'mood' ? (
          <div className="messages-container">
            <MoodTrackerView moodHistory={moodHistory} />
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="messages-container">
              {messages.length === 0 && !isLoading ? (
                <div className="welcome-screen">
                  <div className="welcome-icon">🧠</div>
                  <h2 className="welcome-title">Hi, I'm MindEase</h2>
                  <p className="welcome-subtitle">
                    I'm your compassionate AI mental health companion. I'll listen, support,
                    and gently ask questions to understand how you're truly feeling. 💜
                  </p>
                  <p className="welcome-subtitle" style={{ fontSize: 13, marginTop: -8, opacity: 0.7 }}>
                    Your mood is automatically tracked as we chat — check the <strong>Mood Tracker</strong> in the sidebar.
                  </p>
                  <div className="welcome-suggestions">
                    {SUGGESTIONS.map((s) => (
                      <button key={s.text} className="suggestion-chip" onClick={() => sendMessage(s.text)}>
                        <span className="chip-icon">{s.icon}</span>
                        {s.text}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => {
                    const isLastBotMsg = msg.role === 'bot' &&
                      i === messages.map(m => m.role).lastIndexOf('bot');
                    return (
                      <div key={i} className={`message-row ${msg.role}`}>
                        <div className={`message-avatar ${msg.role}`}>
                          {msg.role === 'bot' ? '🧠' : '👤'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className={`message-bubble ${msg.isMemoryFollowUp ? 'memory-followup-bubble' : ''}`}>
                            {msg.isMemoryFollowUp && <span className="memory-followup-tag">💭 Remembering you…</span>}
                            {msg.content}
                          </div>
                          <div className="message-meta">
                            <span className="message-time">{formatTime(msg.time)}</span>
                            {msg.role === 'user' && moodHistory[Math.floor(i / 2)] && (
                              <span
                                className="message-mood-tag"
                                style={{
                                  color: getMoodColor(moodHistory[Math.floor(i / 2)].emotion),
                                  background: getMoodBg(moodHistory[Math.floor(i / 2)].emotion),
                                }}
                              >
                                {moodHistory[Math.floor(i / 2)].emoji} {moodHistory[Math.floor(i / 2)].emotion}
                              </span>
                            )}
                          </div>
                          {/* Follow-up questions below bot messages */}
                          {msg.role === 'bot' && msg.followUpQuestions?.length > 0 && (
                            <FollowUpQuestions
                              questions={msg.followUpQuestions}
                              onSelect={sendMessage}
                              isLatest={isLastBotMsg && !isLoading}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}


                  {isLoading && (
                    <div className="typing-row">
                      <div className="message-avatar bot">🧠</div>
                      <div className="typing-bubble">
                        <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="input-area">
              {error && <div className="error-toast">⚠️ {error}</div>}
              <div className="disclaimer">
                <span>🔒</span>
                MindEase is not a substitute for professional mental health care.
              </div>
              <div className="input-wrapper">
                <textarea
                  ref={textareaRef}
                  id="chat-input"
                  className="chat-input"
                  placeholder="Share how you're feeling… (Shift+Enter for new line)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  disabled={isLoading}
                />
                <button
                  id="send-btn"
                  className="send-btn"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  title="Send message"
                >
                  ➤
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
