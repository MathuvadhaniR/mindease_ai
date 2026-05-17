import os
from groq import Groq
from dotenv import load_dotenv

# Load your .env file correctly
load_dotenv("properties.env")

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def get_ai_response(user_message, conversation_history=[]):
    # Add user message to history
    conversation_history.append({
        "role": "user",
        "content": user_message
    })

    chat_completion = client.chat.completions.create(
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a compassionate mental health support assistant. "
                    "You help depression patients stay motivated and on track with their treatment. "
                    "Never give medical advice. Always encourage professional help. "
                    "Be warm, empathetic, and supportive."
                )
            }
        ] + conversation_history,
        model="llama-3.3-70b-versatile",
        temperature=0.7,
        max_tokens=500,
    )

    # Get assistant reply
    assistant_reply = chat_completion.choices[0].message.content

    # Save assistant reply to history (for memory)
    conversation_history.append({
        "role": "assistant",
        "content": assistant_reply
    })

    return assistant_reply, conversation_history


# ---- Test it ----
if __name__ == "__main__":
    print("Mental Health Chatbot Started (type 'quit' to exit)\n")
    history = []

    while True:
        user_input = input("You: ")
        if user_input.lower() == "quit":
            break

        response, history = get_ai_response(user_input, history)
        print(f"\nBot: {response}\n")