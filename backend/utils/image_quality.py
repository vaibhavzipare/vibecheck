"""
Image Quality Detection — algorithm-based, no ML model needed.
Checks brightness, blur (Laplacian variance), contrast, and noise.
"""

import numpy as np
from typing import Dict, Any


def analyze_quality(img_array: np.ndarray) -> Dict[str, Any]:
    try:
        import cv2

        img_bgr = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)
        gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)

        # Brightness — mean pixel intensity (0-255)
        brightness = float(np.mean(gray))
        if brightness < 40:
            brightness_flag = "too_dark"
            brightness_score = -1
        elif brightness > 215:
            brightness_flag = "too_bright"
            brightness_score = -1
        elif 80 <= brightness <= 180:
            brightness_flag = "good"
            brightness_score = 1
        else:
            brightness_flag = "acceptable"
            brightness_score = 0

        # Blur — Laplacian variance (high = sharp, low = blurry)
        blur_score_raw = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        if blur_score_raw < 50:
            blur_flag = "very_blurry"
            blur_score = -1
        elif blur_score_raw < 100:
            blur_flag = "slightly_blurry"
            blur_score = 0
        else:
            blur_flag = "sharp"
            blur_score = 1

        # Contrast — standard deviation of pixel values
        contrast = float(np.std(gray))
        if contrast < 20:
            contrast_flag = "low"
            contrast_score = -1
        elif contrast > 80:
            contrast_flag = "high"
            contrast_score = 1
        else:
            contrast_flag = "medium"
            contrast_score = 0

        # Noise — difference from Gaussian blur
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        noise = float(np.std(gray.astype(float) - blurred.astype(float)))
        noise_flag = "noisy" if noise > 15 else "clean"
        noise_score = -1 if noise > 15 else 0

        # Aggregate
        raw = brightness_score + blur_score + contrast_score + noise_score
        if raw >= 2:
            quality_score = 1
        elif raw <= -1:
            quality_score = -1
        else:
            quality_score = 0

        return {
            "brightness": round(brightness, 1),
            "brightness_flag": brightness_flag,
            "blur_score": round(blur_score_raw, 1),
            "blur_flag": blur_flag,
            "contrast": round(contrast, 1),
            "contrast_flag": contrast_flag,
            "noise": round(noise, 2),
            "noise_flag": noise_flag,
            "score": quality_score,
            "error": None,
        }

    except Exception as e:
        return {
            "brightness": 128.0,
            "brightness_flag": "unknown",
            "blur_score": 100.0,
            "blur_flag": "unknown",
            "contrast": 50.0,
            "contrast_flag": "unknown",
            "noise": 0.0,
            "noise_flag": "unknown",
            "score": 0,
            "error": str(e),
        }
