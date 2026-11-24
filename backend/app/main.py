from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.predict import router as predict_router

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