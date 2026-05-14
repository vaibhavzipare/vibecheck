# VibeCheck AI — Image Sentiment Analyzer

Classifies images as **GOOD / BAD / NEUTRAL** using multi-modal AI analysis.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + Tailwind CSS |
| Backend | Python 3.11 + FastAPI |
| Emotion | DeepFace (FER-2013 pretrained) |
| OCR | Tesseract + pytesseract |
| Sentiment | TextBlob (NLTK corpus) |
| Quality | OpenCV algorithm-based |

---

## Setup & Run

### Prerequisites
- Python 3.11 (not 3.12+)
- Node.js 18+
- Tesseract OCR installed

### Backend
```bash
cd backend
py -3.11 -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux
pip install --upgrade pip
pip install -r requirements.txt
python -c "import nltk; nltk.download('punkt'); nltk.download('averaged_perceptron_tagger'); nltk.download('brown')"
python app.py
```

### Frontend
```bash
cd frontend
npm install
echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local
npm run dev
```

Open http://localhost:3000

---

## API

`POST /analyze` — accepts image file, returns:
```json
{
  "result": "GOOD|BAD|NEUTRAL",
  "confidence": 72,
  "scores": { "emotion": 1, "text": 0, "quality": 1, "scene": 0 },
  "details": { "emotions": [], "text": "", "brightness": 120, "blur": 200, "contrast": 60 },
  "explanation": "This image is classified as GOOD because..."
}
```

---

## Windows Tesseract Fix

If you get a Tesseract error, add this line in `utils/text_analysis.py`:
```python
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
```
