from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import io
from PIL import Image
import numpy as np

from utils.emotion import analyze_emotions
from utils.text_analysis import analyze_text
from utils.image_quality import analyze_quality
from utils.scene import analyze_scene, get_classifier
from utils.scoring import compute_final_score, generate_explanation

app = FastAPI(title="AI Image Sentiment Analyzer", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def preload_models():
    try:
        get_classifier()
    except Exception as e:
        print(f"[Startup] CLIP preload failed: {e} — will use fallback")


@app.get("/")
async def root():
    return {"message": "AI Image Sentiment Analyzer API", "version": "2.0.0"}


@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    contents = await file.read()

    try:
        image = Image.open(io.BytesIO(contents))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not process image")

    img_array = np.array(image.convert("RGB"))

    emotion_result = analyze_emotions(img_array)
    text_result    = analyze_text(img_array)
    quality_result = analyze_quality(img_array)
    scene_result   = analyze_scene(img_array)

    scores = {
        "emotion": emotion_result["score"],
        "text":    text_result["score"],
        "quality": quality_result["score"],
        "scene":   scene_result["score"],
    }

    # If CLIP detects bad scene with high confidence, reinforce text score
    if scene_result.get("bad_confidence", 0) > 0.7 and text_result["score"] == 0:
        scores["text"] = -1

    # Don't reward quality if scene is clearly bad
    if scene_result.get("bad_confidence", 0) > 0.7:
        scores["quality"] = min(scores["quality"], 0)

    final       = compute_final_score(scores)
    explanation = generate_explanation(
        final["result"], scores,
        emotion_result, text_result, quality_result, scene_result
    )

    return {
        "result":     final["result"],
        "confidence": final["confidence"],
        "scores":     scores,
        "details": {
            "emotions":        emotion_result.get("emotions", []),
            "face_count":      emotion_result.get("face_count", 0),
            "text":            text_result.get("text", ""),
            "sentiment":       text_result.get("polarity", 0.0),
            "brightness":      quality_result.get("brightness", 0),
            "blur":            quality_result.get("blur_score", 0),
            "contrast":        quality_result.get("contrast", 0),
            "scene_label":     scene_result.get("scene_label", ""),
            "scene_category":  scene_result.get("scene_category", ""),
            "bad_confidence":  scene_result.get("bad_confidence", 0.0),
            "good_confidence": scene_result.get("good_confidence", 0.0),
        },
        "explanation": explanation,
    }


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)