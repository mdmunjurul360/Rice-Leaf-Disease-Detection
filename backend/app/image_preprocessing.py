import numpy as np
from tensorflow.keras.applications.resnet50 import preprocess_input
from PIL import Image

IMG_SIZE = (224, 224)

def preprocess_image(file):
    img = Image.open(file).convert("RGB")
    img = img.resize(IMG_SIZE)

    img_array = np.asarray(img, dtype=np.float32)
    img_array = np.expand_dims(img_array, axis=0)

    return preprocess_input(img_array)