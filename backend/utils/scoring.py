"""
Final Scoring Logic + Explainable AI Explanation Generator
"""

from typing import Dict, Any


def compute_final_score(scores: Dict[str, int]) -> Dict[str, Any]:
    total = sum(scores.values())

    if total > 0:
        result = "GOOD"
    elif total < 0:
        result = "BAD"
    else:
        result = "NEUTRAL"

    abs_score = abs(total)
    confidence = {0: 40, 1: 55, 2: 72, 3: 88}.get(abs_score, 97)

    return {
        "result":     result,
        "confidence": confidence,
        "total":      total,
    }


def generate_explanation(
    result: str,
    scores: Dict,
    emotion_result: Dict,
    text_result: Dict,
    quality_result: Dict,
    scene_result: Dict = None,
) -> str:
    reasons = []

    # Emotion
    emotions   = emotion_result.get("emotions", [])
    face_count = emotion_result.get("face_count", 0)
    if face_count == 0:
        reasons.append("No faces were detected in the image")
    elif scores["emotion"] > 0:
        reasons.append(f"Detected {face_count} face(s) with positive emotions: {', '.join(set(emotions))}")
    elif scores["emotion"] < 0:
        reasons.append(f"Detected {face_count} face(s) with negative emotions: {', '.join(set(emotions))}")
    else:
        reasons.append(f"Detected {face_count} face(s) with neutral/mixed emotions: {', '.join(set(emotions))}")

    # Text
    text     = text_result.get("text", "")
    polarity = text_result.get("polarity", 0.0)
    if not text:
        reasons.append("No readable text found in the image")
    elif scores["text"] > 0:
        reasons.append(f"Text carries positive sentiment (polarity: {polarity:+.2f})")
    elif scores["text"] < 0:
        reasons.append(f"Text carries negative sentiment (polarity: {polarity:+.2f})")
    else:
        reasons.append(f"Text sentiment is neutral (polarity: {polarity:+.2f})")

    # Quality
    b_flag     = quality_result.get("brightness_flag", "")
    blur_flag  = quality_result.get("blur_flag", "")
    c_flag     = quality_result.get("contrast_flag", "")
    noise_flag = quality_result.get("noise_flag", "")

    if scores["quality"] > 0:
        reasons.append("Image quality is good — sharp, well-lit, good contrast")
    else:
        issues = []
        if "dark"   in b_flag:    issues.append("too dark")
        if "bright" in b_flag:    issues.append("overexposed")
        if "blurry" in blur_flag: issues.append("blurry")
        if c_flag   == "low":     issues.append("low contrast")
        if noise_flag == "noisy": issues.append("noisy/grainy")
        if issues:
            reasons.append("Image quality issues: " + ", ".join(issues))
        else:
            reasons.append("Image quality is acceptable")

    # Scene (CLIP)
    if scene_result:
        scene_label    = scene_result.get("scene_label", "")
        scene_category = scene_result.get("scene_category", "")
        bad_conf       = scene_result.get("bad_confidence", 0.0)
        good_conf      = scene_result.get("good_confidence", 0.0)
        scene_error    = scene_result.get("error")

        if scene_error:
            reasons.append("Scene analysis unavailable")
        elif scores["scene"] > 0:
            reasons.append(f"Scene classified as positive: '{scene_label}' (confidence: {good_conf:.0%})")
        elif scores["scene"] < 0:
            reasons.append(f"Scene classified as harmful/negative: '{scene_label}' (confidence: {bad_conf:.0%})")
        else:
            reasons.append(f"Scene is neutral: '{scene_label}'")

    bullets = "\n".join(f"• {r}" for r in reasons)
    return f"This image is classified as {result} because:\n{bullets}"
