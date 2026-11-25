import logging

from . import model_service
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .predict import router as predict_router

app = FastAPI(
    title="Rice Leaf Disease Detection API",
    description="Backend API for Rice Leaf Disease Detection Thesis",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(predict_router)

logger = logging.getLogger(__name__)


@app.on_event("startup")
def report_resnet_model():
    model_path = model_service.MODEL_PATH.resolve()
    exists = model_path.is_file()
    print(f"ResNet50 model path: {model_path}; exists={exists}", flush=True)
    if exists:
        model = model_service.load_model("ResNet50")
        print(f"ResNet50 loaded model output shape: {tuple(model.output_shape)}", flush=True)
    else:
        print(f"ResNet50 model file is missing at {model_path}", flush=True)


@app.get("/")
def home():
    return {
        "message": "Rice Leaf Disease Detection API is Running Successfully!"
    }


@app.get("/health")
def health():
    return {
        "status": "OK"
    }


@app.get("/models")
def available_models():
    return {"models": model_service.model_availability()}