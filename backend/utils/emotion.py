"""
Facial Emotion Detection using DeepFace
Pretrained on FER-2013 dataset (35,887 labeled face images, 7 emotion classes)
"""

import numpy as np
from typing import Dict, Any

EMOTION_SCORES = {
    "happy": 1,
    "surprise": 0.5,
    "neutral": 0,
    "disgust": -0.5,
    "sad": -1,
    "angry": -1,
    "fear": -1,
}


def analyze_emotions(img_array: np.ndarray) -> Dict[str, Any]:
    try:
        from deepface import DeepFace

        results = DeepFace.analyze(
            img_path=img_array,
            actions=["emotion"],
            enforce_detection=False,
            silent=True,
        )

        if not isinstance(results, list):
            results = [results]

        emotions = []
        total_score = 0.0

        for face in results:
            dominant = face.get("dominant_emotion", "neutral").lower()
            emotions.append(dominant)
            total_score += EMOTION_SCORES.get(dominant, 0)

        face_count = len(emotions)
        avg_score = (total_score / face_count) if face_count > 0 else 0

        if avg_score > 0.2:
            score = 1
        elif avg_score < -0.2:
            score = -1
        else:
            score = 0

        return {
            "emotions": emotions,
            "face_count": face_count,
            "score": score,
            "raw_score": round(avg_score, 2),
            "error": None,
        }

    except Exception as e:
        print(f"[Emotion] Error: {e}")  # ADD THIS LINE
        return {
            "emotions": [],
            "face_count": 0,
            "score": 0,
            "raw_score": 0.0,
            "error": str(e),
        }
