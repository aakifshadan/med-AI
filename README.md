# 🩺 MediGuide AI — Medical Symptom Explainer

An AI-powered web app that helps users understand their symptoms in plain language.
Built with **Python Flask** (backend) + **HTML/CSS/JS** (frontend) + **Google Gemini API**.

---

## 📁 Project Structure

```
med-ai/
├── app.py                  ← Flask backend (Python)
├── requirements.txt        ← Python dependencies
├── .env.example            ← Example env file
├── .gitignore              ← Git ignore rules
├── templates/
│   └── index.html          ← Main HTML page
└── static/
    ├── style.css           ← All styles
    └── script.js           ← Frontend logic
```

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/aakifshadan/med-ai.git
cd med-ai
```

### 2. Set Up Python Environment
```bash
python -m venv venv
venv\\Scripts\\activate  # On Windows
# source venv/bin/activate  # On macOS/Linux
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure API Key
- Copy `.env.example` to `.env`
- Add your Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

```bash
# .env file
GEMINI_API_KEY=your-actual-api-key-here
```

### 5. Run the App
```bash
python app.py
```

Open your browser to `http://127.0.0.1:5000`

---

## ⚙️ How It Works

1. User describes symptoms in the text area
2. Frontend sends the message to backend `/analyze` endpoint
3. Backend calls Google Gemini API with system prompt
4. Gemini returns structured JSON with:
   - Possible conditions with likelihood
   - Severity level (Low/Medium/High/Emergency)
   - Immediate steps to take
   - Follow-up questions for refinement
5. Frontend renders results in a beautiful, responsive UI

---

## 🔐 Security

- **API Key**: Stored in `.env` file (never committed to Git)
- `.gitignore` excludes sensitive files
- CORS enabled for frontend-backend communication

---

## ⚠️ Disclaimer

This is NOT a medical diagnostic tool. It's for educational purposes only.
Always consult with a licensed healthcare professional for medical advice.

---

## 📦 Technologies

- **Backend**: Flask 3.0.3, Python 3.11+
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **AI**: Google Generative AI (Gemini 2.5 Flash)
- **Environment**: python-dotenv

---

## 📝 License

MIT License - Feel free to use this project as you wish!