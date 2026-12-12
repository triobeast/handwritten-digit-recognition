from flask import Flask, render_template, request, jsonify
import base64
import io
import os

import numpy as np
from PIL import Image, ImageChops
from tensorflow.keras.models import load_model

app = Flask(__name__)
MODEL_PATH = "digit_model.keras"
model = None


def get_model():
    global model
    if model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "Model not found. Run 'python train.py' first to train the AI model."
            )
        model = load_model(MODEL_PATH)
    return model


def prepare_image(image):
    """Convert a black-background/white-ink drawing into a centered MNIST-like 28x28 image."""
    image = image.convert("L")
    # Remove faint antialiasing noise.
    image = image.point(lambda p: 255 if p > 35 else 0)

    bbox = image.getbbox()
    if bbox is None:
        raise ValueError("Please draw a digit before predicting.")

    image = image.crop(bbox)
    image.thumbnail((20, 20), Image.Resampling.LANCZOS)

    canvas = Image.new("L", (28, 28), 0)
    x = (28 - image.width) // 2
    y = (28 - image.height) // 2
    canvas.paste(image, (x, y))

    arr = np.asarray(canvas, dtype=np.float32) / 255.0
    return arr.reshape(1, 28, 28, 1)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    try:
        payload = request.get_json(silent=True) or {}
        data_url = payload.get("image", "")
        if "," not in data_url:
            return jsonify({"error": "The drawing image was not received."}), 400

        image_bytes = base64.b64decode(data_url.split(",", 1)[1])
        image = Image.open(io.BytesIO(image_bytes))
        input_image = prepare_image(image)

        predictions = get_model().predict(input_image, verbose=0)[0]
        digit = int(np.argmax(predictions))
        confidence = float(predictions[digit]) * 100

        return jsonify({
            "digit": digit,
            "confidence": round(confidence, 2),
            "probabilities": [round(float(p) * 100, 2) for p in predictions]
        })
    except (ValueError, base64.binascii.Error) as exc:
        return jsonify({"error": str(exc)}), 400
    except FileNotFoundError as exc:
        return jsonify({"error": str(exc)}), 503
    except Exception as exc:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "Prediction failed. Please check the terminal for details."}), 500


if __name__ == "__main__":
    app.run(debug=True)
