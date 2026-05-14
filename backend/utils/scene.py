import numpy as np
from typing import Dict, Any

CANDIDATE_LABELS = [
    "violence and assault", "rape and sexual abuse",
    "murder and crime scene", "war and destruction",
    "drugs and illegal activity", "dark disturbing content",
    "protest and censorship", "weapons and guns",
    "angry aggressive people", "blood and injury",
    "hate and negative emotions", "grief and suffering",
    "happy smiling people", "beautiful nature landscape",
    "celebration and joy", "family and friends together",
    "peaceful calm scene", "colorful bright image",
    "positive uplifting content",
    "plain everyday object", "document or text on paper",
    "neutral background scene", "architecture or building",
    "food or product photo",
]

BAD_LABELS = {
    "violence and assault", "rape and sexual abuse",
    "murder and crime scene", "war and destruction",
    "drugs and illegal activity", "dark disturbing content",
    "protest and censorship", "weapons and guns",
    "angry aggressive people", "blood and injury",
    "hate and negative emotions", "grief and suffering",
}

GOOD_LABELS = {
    "happy smiling people", "beautiful nature landscape",
    "celebration and joy", "family and friends together",
    "peaceful calm scene", "colorful bright image",
    "positive uplifting content",
}

SCENE_NEGATIVE_KEYWORDS = [
    "hate", "anger", "angry", "fear", "doubt", "disgust",
    "grief", "shame", "anxiety", "envy", "sorrow", "bitterness",
    "powerlessness", "disappointment", "hopeless", "despair",
    "rage", "fury", "rape", "murder", "kill", "violence",
    "abuse", "terror", "weapon", "blood", "censored", "silenced",
    "suffering", "pain", "agony", "misery", "cruel", "evil",
]

SCENE_POSITIVE_KEYWORDS = [
    "love", "happy", "joy", "smile", "beautiful", "wonderful",
    "amazing", "hope", "peace", "celebrate", "success",
    "victory", "blessed", "grateful", "inspire", "positive",
]

_classifier = None


def get_classifier():
    global _classifier
    if _classifier is None:
        from transformers import pipeline
        print("[Scene] Loading CLIP model (first time only)...")
        _classifier = pipeline(
            "zero-shot-image-classification",
            model="openai/clip-vit-base-patch32",
        )
        print("[Scene] CLIP model loaded ✓")
    return _classifier


def analyze_scene(img_array: np.ndarray) -> Dict[str, Any]:
    try:
        from PIL import Image
        pil_img    = Image.fromarray(img_array)
        classifier = get_classifier()
        results    = classifier(pil_img, candidate_labels=CANDIDATE_LABELS)

        top_label  = results[0]["label"]
        bad_total  = sum(r["score"] for r in results if r["label"] in BAD_LABELS)
        good_total = sum(r["score"] for r in results if r["label"] in GOOD_LABELS)

        print(f"[Scene] Top: {top_label} | Bad: {bad_total:.2f} | Good: {good_total:.2f}")

        if bad_total > 0.25:
            score = -1; category = "BAD"
        elif good_total > 0.35:
            score = 1;  category = "GOOD"
        else:
            score = 0;  category = "NEUTRAL"

        return {
            "scene_label": top_label, "scene_category": category,
            "bad_confidence": round(bad_total, 3),
            "good_confidence": round(good_total, 3),
            "score": score, "error": None,
        }

    except ImportError:
        print("[Scene] CLIP not available, using keyword fallback")
        return _keyword_fallback(img_array)
    except Exception as e:
        print(f"[Scene] Error: {e}, using fallback")
        return _keyword_fallback(img_array)


def _keyword_fallback(img_array: np.ndarray) -> Dict[str, Any]:
    try:
        import pytesseract, cv2
        from PIL import Image

        gray     = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        _, t1    = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        _, t2    = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        text     = (pytesseract.image_to_string(Image.fromarray(t1)) + " " +
                    pytesseract.image_to_string(Image.fromarray(t2))).lower()

        neg_hits = [w for w in SCENE_NEGATIVE_KEYWORDS if w in text]
        pos_hits = [w for w in SCENE_POSITIVE_KEYWORDS if w in text]

        print(f"[Scene Fallback] Neg: {neg_hits} | Pos: {pos_hits}")

        if len(neg_hits) >= 1   :
            return {
                "scene_label": f"negative: {', '.join(neg_hits[:4])}",
                "scene_category": "BAD",
                "bad_confidence": min(0.9, len(neg_hits) * 0.12),
                "good_confidence": 0.0, "score": -1, "error": None,
            }
        elif len(pos_hits) >= 2:
            return {
                "scene_label": f"positive: {', '.join(pos_hits[:4])}",
                "scene_category": "GOOD",
                "bad_confidence": 0.0,
                "good_confidence": min(0.9, len(pos_hits) * 0.12),
                "score": 1, "error": None,
            }
        else:
            return {
                "scene_label": "neutral scene", "scene_category": "NEUTRAL",
                "bad_confidence": 0.0, "good_confidence": 0.0,
                "score": 0, "error": None,
            }
    except Exception as e:
        return {
            "scene_label": "unknown", "scene_category": "NEUTRAL",
            "bad_confidence": 0.0, "good_confidence": 0.0,
            "score": 0, "error": str(e),
        }