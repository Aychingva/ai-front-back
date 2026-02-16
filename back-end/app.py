from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import base64

app = Flask(__name__)
CORS(app)

model = tf.keras.models.load_model("emnist_cnn.h5")
labels = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

def preprocess_image(img):
    # Convert to grayscale 28x28
    img = img.convert("L").resize((28,28))
    img_array = np.array(img)
    
    # Save original for debugging
    Image.fromarray(img_array).save("debug_step1_resized.png")
    
    # Orientation fix - only rotation, no flip
    img_array = np.rot90(img_array, k=1)
    Image.fromarray(img_array).save("debug_step2_rotated.png")
    
    # Normalize
    img_array = img_array.astype("float32") / 255.0
    
    # Add channel dimension
    img_array = np.expand_dims(img_array, axis=-1)
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json["image"]
    
    # Remove header
    header, data = data.split(",",1)
    img_bytes = base64.b64decode(data)
    img = Image.open(io.BytesIO(img_bytes))
    
    # Save original canvas drawing
    img.save("debug_step0_canvas.png")
    
    # Preprocess
    x = preprocess_image(img)
    
    # Predict
    pred = model.predict(x, verbose=0)[0]
    
    # Top 3 predictions
    top3_idx = np.argsort(pred)[-3:][::-1]
    top3 = [{"label": labels[i], "prob": float(pred[i])} for i in top3_idx]
    
    print(f"\nTop 3 predictions:")
    for p in top3:
        print(f"  {p['label']}: {p['prob']*100:.2f}%")
    
    return jsonify({"predictions": top3})

if __name__ == "__main__":
    app.run(debug=True)