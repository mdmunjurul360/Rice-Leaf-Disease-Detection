from pathlib import Path

import tensorflow as tf

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "ai" / "model" / "rice_leaf_model.keras"
EXPECTED_CLASS_COUNT = 10

# Load the model once during application startup to avoid side effects
# during import and keep the server process stable under uvicorn reloads.
model = None


def load_model():
    """Load the trained Keras model into the module-level `model` variable.

    Safe to call multiple times; will only load once.
    """
    global model
    if model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
        loaded_model = tf.keras.models.load_model(MODEL_PATH)
        if tuple(loaded_model.output_shape) != (None, EXPECTED_CLASS_COUNT):
            raise ValueError(
                f"Expected model output shape (None, {EXPECTED_CLASS_COUNT}), "
                f"got {loaded_model.output_shape}"
            )
        model = loaded_model
        print(f"✅ Model loaded successfully from {MODEL_PATH}")
    return model
