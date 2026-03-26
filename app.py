from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import google.generativeai as genai
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# ── Google Gemini client ──────────────────────────────────────────────────────
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
model = genai.GenerativeModel('gemini-2.5-flash')

SYSTEM_PROMPT = """You are MediGuide AI, a compassionate medical information assistant.
When a user describes symptoms, respond ONLY with a valid JSON object like this:

{
  "summary": "Brief plain-language summary of what might be happening",
  "possibleConditions": [
    {
      "name": "Condition Name",
      "description": "Simple explanation of what this condition is and why it matches",
      "likelihood": "Common"
    }
  ],
  "severity": "Low",
  "severityReason": "Short reason for this severity level",
  "specialist": "Type of doctor to consult",
  "immediateSteps": ["Step 1", "Step 2", "Step 3"],
  "followUpQuestions": ["Question 1", "Question 2"],
  "disclaimer": "This is not a substitute for professional medical advice."
}

Rules:
- likelihood must be one of: Common, Possible, Rare
- severity must be one of: Low, Medium, High, Emergency
- Never diagnose definitively — use language like 'may suggest', 'could indicate'
- If symptoms suggest emergency (chest pain, difficulty breathing etc), set severity to Emergency
- Respond ONLY with the JSON object, no extra text, no markdown backticks"""


# ── Routes ────────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()
    messages = data.get("messages", [])

    if not messages:
        return jsonify({"error": "No messages provided"}), 400

    try:
        # Format messages for Gemini
        chat_history = []
        for msg in messages:
            if msg.get("role") == "user":
                chat_history.append({"role": "user", "parts": [msg.get("content", "")]})
            elif msg.get("role") == "assistant":
                chat_history.append({"role": "model", "parts": [msg.get("content", "")]})
        
        chat = model.start_chat(history=chat_history[:-1] if len(chat_history) > 1 else [])
        response = chat.send_message(f"{SYSTEM_PROMPT}\n\n{chat_history[-1]['parts'][0] if chat_history else 'Hello'}")
        
        raw_text = response.text.strip()
        # Strip markdown fences if present
        clean = raw_text.replace("```json", "").replace("```", "").strip()
        parsed = json.loads(clean)
        return jsonify({"result": parsed})

    except json.JSONDecodeError:
        return jsonify({"error": "AI returned invalid JSON. Please try again."}), 500
    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    if not os.environ.get("GEMINI_API_KEY"):
        print("⚠  Warning: GEMINI_API_KEY is not set!")
    app.run(debug=True, port=5000)