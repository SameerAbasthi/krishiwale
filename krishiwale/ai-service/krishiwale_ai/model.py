"""TensorFlow image classifier wrapper used by the private inference API."""
from __future__ import annotations
import numpy as np
from PIL import Image
import tensorflow as tf

class Predictor:
    def __init__(self, model_path: str):
        self.model = tf.keras.models.load_model(model_path, compile=False)

    def probs(self, image: Image.Image, temperature: float = 1.0) -> np.ndarray:
        image = image.convert("RGB").resize((224, 224))
        x = np.asarray(image, dtype=np.float32)
        x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
        logits = np.asarray(self.model(np.expand_dims(x, 0), training=False))[0].astype(np.float64)
        logits = logits / max(float(temperature), 1e-3)
        logits -= logits.max()
        exp = np.exp(logits)
        return (exp / exp.sum()).astype(np.float32)
