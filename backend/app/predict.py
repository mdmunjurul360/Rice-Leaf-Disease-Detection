from time import perf_counter

import numpy as np
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from . import model_service
from .image_preprocessing import preprocess_image

router = APIRouter()

CLASS_NAMES = [
    "Bacterial Blight",
    "Brown Spot",
    "Healthy",
    "Hispa",
    "Leaf Blast",
    "Leaf Scald",
    "Leaf Smut",
    "Narrow Brown Spot",
    "Neck Blast",
    "Tungro"
]


@router.post("/predict")
def predict(
    file: UploadFile = File(...),
    model_name: str = Form("ResNet50"),
):
    try:
        img = preprocess_image(file.file, model_name)
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file must be a valid image."
        ) from exc

    try:
        model = model_service.load_model(model_name)
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Prediction model is unavailable: {exc}"
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Prediction model is invalid: {exc}"
        ) from exc

    started_at = perf_counter()
    probabilities = model.predict(img, verbose=0)[0]
    inference_ms = (perf_counter() - started_at) * 1000
    top_indices = np.argsort(probabilities)[-3:][::-1]

    top3 = [
        {
            "disease": CLASS_NAMES[index],
            "probability": float(probabilities[index])
        }
        for index in top_indices
    ]

    return {
        "disease": top3[0]["disease"],
        "confidence": top3[0]["probability"],
        "top3": top3,
        "inference_ms": inference_ms
    }