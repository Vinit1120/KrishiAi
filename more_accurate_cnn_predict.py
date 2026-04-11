import cv2
import numpy as np
import pandas as pd
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import pickle
import re

# ----------------------------
# Load trained CNN model
# ----------------------------
model = load_model("C:/Users/rahul/Desktop/SIH 2025/CNN/plant_disease_model.h5")

# Load class indices
with open("C:/Users/rahul/Desktop/SIH 2025/CNN/class_indices.pkl", "rb") as f:
    class_indices = pickle.load(f)

# Reverse mapping {index: class_name}
idx_to_class = {v: k for k, v in class_indices.items()}

# ----------------------------
# Load Precomputed Validation CSV
# ----------------------------
validation_df = pd.read_csv(
    r"C:\Users\rahul\Desktop\SIH 2025\CNN\cnn_validation_result_with_solutions.csv"
)
# Lowercase + strip for consistent matching
validation_df = validation_df.astype(str).apply(lambda col: col.str.strip().str.lower())

# ----------------------------
# Utility: Clean CNN label
# ----------------------------
def clean_cnn_label(label: str):
    label = label.replace("___", "_").replace("__", "_")
    label = re.sub(r"[()]", "", label)
    return label.lower().strip()

# ----------------------------
# Prediction Function
# ----------------------------
def predict_frame(frame):
    # Preprocess image
    img = cv2.resize(frame, (224, 224))
    img_array = image.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    # Predict with CNN
    prediction = model.predict(img_array, verbose=0)
    predicted_class_idx = np.argmax(prediction)
    predicted_class_name = idx_to_class[predicted_class_idx]

    # Normalize CNN label
    cnn_label_clean = clean_cnn_label(predicted_class_name)

    # Make sure CSV also has cleaned column
    validation_df["cnn_predicted_label"] = validation_df["cnn_predicted_label"].apply(clean_cnn_label)

    # Lookup in validation CSV
    row = validation_df[validation_df["cnn_predicted_label"] == cnn_label_clean]

    print(f"\n🔎 Raw CNN label: {predicted_class_name}")
    print(f"👉 Cleaned label: {cnn_label_clean}")

    if not row.empty:
        crop = row.iloc[0]["normalized_crop"]
        disease = row.iloc[0]["normalized_disease"]
        artificial = row.iloc[0]["artificial_solution"]
        natural = row.iloc[0]["natural_solution"]

        print(f"🌱 Crop: {crop.capitalize()} | Disease: {disease.capitalize()}")
        print(f"   💊 Artificial Solution: {artificial}")
        print(f"   🌿 Natural Solution: {natural}\n")
    else:
        print(f"⚠️ No solution found in CSV for {cnn_label_clean}\n")

# ----------------------------
# Camera Loop
# ----------------------------
cap = cv2.VideoCapture(0)

print("📷 Camera is ON")
print("👉 Press 's' to capture & predict")
print("👉 Press 'q' to quit\n")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    cv2.imshow("Plant Disease Detection (Press 's' to capture)", frame)

    key = cv2.waitKey(1) & 0xFF

    if key == ord("s"):
        predict_frame(frame)

    elif key == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
