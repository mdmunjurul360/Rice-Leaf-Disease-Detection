import numpy as np
from tensorflow.keras.applications.densenet import preprocess_input as densenet_preprocess
from tensorflow.keras.applications.efficientnet import preprocess_input as efficientnet_preprocess
from tensorflow.keras.applications.inception_v3 import preprocess_input as inception_preprocess
from tensorflow.keras.applications.mobilenet_v3 import preprocess_input as mobilenet_preprocess
from tensorflow.keras.applications.resnet50 import preprocess_input as resnet_preprocess
from tensorflow.keras.applications.xception import preprocess_input as xception_preprocess
from PIL import Image

IMG_SIZE = (224, 224)
PREPROCESSORS = {
    "ResNet50": resnet_preprocess,
    "EfficientNet-B0": efficientnet_preprocess,
    "MobileNetV3": mobilenet_preprocess,
    "DenseNet121": densenet_preprocess,
    "InceptionV3": inception_preprocess,
    "Xception": xception_preprocess,
}


def preprocess_image(file, model_name: str = "ResNet50"):
    img = Image.open(file).convert("RGB")
    img = img.resize(IMG_SIZE)

    img_array = np.asarray(img, dtype=np.float32)
    img_array = np.expand_dims(img_array, axis=0)

    try:
        preprocess = PREPROCESSORS[model_name]
    except KeyError as exc:
        raise ValueError(f"Unsupported model: {model_name}") from exc
    return preprocess(img_array)