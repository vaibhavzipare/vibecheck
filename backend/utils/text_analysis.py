import re
import numpy as np
from typing import Dict, Any

NEGATIVE_KEYWORDS = [
    "rape", "murder", "kill", "abuse", "violence", "kidnap",
    "attack", "assault", "hate", "terror", "death", "crime",
    "torture", "shoot", "bomb", "war", "suicide", "threat",
    "weapon", "blood", "hurt", "harm", "danger", "illegal",
    "drugs", "trafficking", "exploit", "censored", "silenced",
    "anger", "angry", "fear", "doubt", "disgust", "grief",
    "shame", "anxiety", "envy", "sorrow", "bitterness",
    "powerlessness", "disappointment", "hopeless", "despair",
    "worthless", "failure", "evil", "corrupt", "horrible",
    "terrible", "awful", "nightmare", "suffer", "pain",
    "agony", "misery", "rage", "fury", "cruel", "sad",
    "depressed", "depression", "lonely", "broken", "lost",
]

POSITIVE_KEYWORDS = [
    "happy", "joy", "love", "smile", "beautiful", "wonderful",
    "amazing", "hope", "peace", "celebrate", "success",
    "victory", "blessed", "grateful", "inspire", "positive",
    "great", "awesome", "fantastic", "excellent", "perfect",
]


def preprocess_for_ocr(pil_img):
    import cv2
    import numpy as np
    from PIL import Image

    img  = np.array(pil_img.convert("RGB"))
    gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    results = []

    _, t1 = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    results.append(Image.fromarray(t1))
    results.append(Image.fromarray(cv2.bitwise_not(t1)))

    scale    = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    denoised = cv2.fastNlMeansDenoising(scale, h=30)
    _, t2    = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    results.append(Image.fromarray(t2))

    adaptive = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 11, 2
    )
    results.append(Image.fromarray(adaptive))

    return results


def analyze_text(img_array: np.ndarray) -> Dict[str, Any]:
    try:
        import pytesseract
        from PIL import Image
        from textblob import TextBlob
        
        pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

        pil_img   = Image.fromarray(img_array)
        all_texts = []

        all_texts.append(pytesseract.image_to_string(pil_img, config='--psm 3'))

        for processed in preprocess_for_ocr(pil_img):
            try:
                all_texts.append(pytesseract.image_to_string(processed, config='--psm 3'))
                all_texts.append(pytesseract.image_to_string(processed, config='--psm 6'))
            except:
                pass

        clean_texts = [re.sub(r"\s+", " ", t).strip() for t in all_texts if len(t.strip()) >= 3]
        clean_text  = max(clean_texts, key=len) if clean_texts else ""

        print(f"[Text] Extracted: {clean_text[:100]}")

        if not clean_text:
            return {"text": "", "polarity": 0.0, "subjectivity": 0.0, "score": 0, "error": None}

        text_lower = clean_text.lower()
        neg_hits   = [w for w in NEGATIVE_KEYWORDS if w in text_lower]
        pos_hits   = [w for w in POSITIVE_KEYWORDS if w in text_lower]

        print(f"[Text] Negative hits: {neg_hits}")
        print(f"[Text] Positive hits: {pos_hits}")

        if len(neg_hits) >= 1:
            return {
                "text": clean_text[:500], "polarity": -1.0,
                "subjectivity": 1.0, "score": -1, "error": None,
            }

        if len(pos_hits) >= 2:
            return {
                "text": clean_text[:500], "polarity": 1.0,
                "subjectivity": 0.8, "score": 1, "error": None,
            }

        blob     = TextBlob(clean_text)
        polarity = round(blob.sentiment.polarity, 3)
        score    = 1 if polarity > 0.05 else -1 if polarity < -0.05 else 0

        return {
            "text": clean_text[:500], "polarity": polarity,
            "subjectivity": round(blob.sentiment.subjectivity, 3),
            "score": score, "error": None,
        }

    except Exception as e:
        return {"text": "", "polarity": 0.0, "subjectivity": 0.0, "score": 0, "error": str(e)}