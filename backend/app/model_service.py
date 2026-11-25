import logging
from pathlib import Path

import tensorflow as tf

logger = logging.getLogger(__name__)
PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_DIRECTORY = PROJECT_ROOT / "ai" / "model"
MODEL_PATH = MODEL_DIRECTORY / "rice_leaf_model.keras"
EXPECTED_OUTPUT_SHAPE = (None, 10)
MODEL_PATHS = {
    "ResNet50": MODEL_PATH,
    "EfficientNet-B0": MODEL_DIRECTORY / "efficientnetb0_best.keras",
    "MobileNetV3": MODEL_DIRECTORY / "mobilenetv3_best.keras",
    "DenseNet121": MODEL_DIRECTORY / "densenet121_best.keras",
    "InceptionV3": MODEL_DIRECTORY / "inceptionv3_best.keras",
    "Xception": MODEL_DIRECTORY / "xception_best.keras",
}

_models: dict[str, tf.keras.Model] = {}


def model_availability() -> list[dict[str, str | bool]]:
    return [
        {
            "name": name,
            "filename": path.name,
            "available": path.is_file(),
            "active": name == "ResNet50",
        }
        for name, path in MODEL_PATHS.items()
    ]


def load_model(model_name: str = "ResNet50") -> tf.keras.Model:
    if model_name not in MODEL_PATHS:
        raise ValueError(f"Unsupported model: {model_name}")

    if model_name not in _models:
        model_path = MODEL_PATHS[model_name].resolve()
        if not model_path.is_file():
            raise FileNotFoundError(f"Model file not found: {model_path}")

        logger.info("Loading %s from %s", model_name, model_path)
        loaded_model = tf.keras.models.load_model(model_path)
        if tuple(loaded_model.output_shape) != EXPECTED_OUTPUT_SHAPE:
            raise ValueError(
                f"Expected model output shape {EXPECTED_OUTPUT_SHAPE}, "
                f"got {loaded_model.output_shape}"
            )
        _models[model_name] = loaded_model
        logger.info("%s loaded with output shape %s", model_name, loaded_model.output_shape)

    return _models[model_name]
