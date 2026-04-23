"""
Disease and Fertilizer Module
Identifies plant diseases via CNN image classification and recommends solutions.
"""

import cv2
import os
import numpy as np
import pandas as pd
import joblib
import re
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image

# --- DYNAMIC PATH CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

MODEL_PATH = os.path.join(BASE_DIR, "models", "cnn", "plant_disease_model.h5")
INDICES_PATH = os.path.join(BASE_DIR, "models", "mappings", "class_indices.joblib")
CSV_PATH = os.path.join(BASE_DIR, "data", "disease_and_fertilizer", "disease_solutions.csv")

# --- MODEL & DATA INITIALIZATION ---
try:
    # Model and class indices are global for performance
    if os.path.exists(MODEL_PATH):
        model = load_model(MODEL_PATH, compile=False)
    else:
        model = None
        
    if os.path.exists(INDICES_PATH):
        class_indices = joblib.load(INDICES_PATH)
        idx_to_class = {v: k for k, v in class_indices.items()}
    else:
        idx_to_class = {}

    if os.path.exists(CSV_PATH):
        validation_df = pd.read_csv(CSV_PATH)
        validation_df = validation_df.astype(str).apply(lambda col: col.str.strip().str.lower())
        validation_df["cnn_predicted_label"] = validation_df["cnn_predicted_label"].apply(
            lambda x: re.sub(r"[()]", "", x.replace("___", "_").replace("__", "_")).lower().strip()
        )
    else:
        validation_df = pd.DataFrame()

except Exception as e:
    print(f"Initialization Warning: {str(e)}")

# --- UTILITIES ---

def clean_cnn_label(label: str) -> str:
    """Sanitize the CNN label to match CSV formatting."""
    label = label.replace("___", "_").replace("__", "_")
    label = re.sub(r"[()]", "", label)
    return label.lower().strip()

def is_blurry(frame) -> bool:
    """Evaluate image focus using Laplacian variance."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    return variance < 100.0

def is_crop_image(frame) -> bool:
    """Validate if the image contains green or brown crop-like pixels."""
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    mask_green = cv2.inRange(hsv, np.array([30, 50, 50]), np.array([90, 255, 255]))
    mask_brown = cv2.inRange(hsv, np.array([10, 70, 30]), np.array([20, 255, 150]))
    combined_mask = cv2.bitwise_or(mask_green, mask_brown)
    
    total_pixels = frame.shape[0] * frame.shape[1]
    crop_pixels = cv2.countNonZero(combined_mask)
    return (crop_pixels / total_pixels) >= 0.15

# --- INFERENCE ENGINE ---

def predict_frame(frame, is_verified_crop: bool = False) -> str:
    """Runs CNN prediction on a single OpenCV frame."""
    if model is None:
        return "Core Error: Disease detection model not loaded."

    # Preprocessing
    img = cv2.resize(frame, (224, 224))
    img_array = image.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    # Core Prediction (Strictly unchanged)
    prediction = model.predict(img_array, verbose=0)
    predicted_class_idx = int(np.argmax(prediction))
    confidence = float(np.max(prediction)) * 100
    predicted_class_name = idx_to_class.get(predicted_class_idx, "Unknown")

    # Dynamic thresholding
    threshold = 45.0 if is_verified_crop else 60.0
    if confidence < threshold:
        return f"Prediction Rejected: Confidence too low ({confidence:.2f}%). Please provide a clearer crop image."

    cnn_label_clean = clean_cnn_label(predicted_class_name)
    row = validation_df[validation_df["cnn_predicted_label"] == cnn_label_clean]

    results = [
        f"Detected Class: {predicted_class_name}",
        f"Confidence: {confidence:.2f}%"
    ]

    if not row.empty:
        # Standard match
        crop = row.iloc[0]["normalized_crop"]
        disease = row.iloc[0]["normalized_disease"]
        results.append(f"Crop: {crop.capitalize()} | Status: {disease.capitalize()}")
        
        if "healthy" not in disease:
            results.append(f"Organic Treatment: {row.iloc[0]['natural_solution']}")
            results.append(f"Chemical Fix: {row.iloc[0]['artificial_solution']}")
    else:
        # Fuzzy keyword matching
        keywords = re.sub(r"[_]", " ", cnn_label_clean).split()
        for kw in keywords:
            if len(kw) < 4: continue
            match = validation_df[validation_df["cnn_predicted_label"].str.contains(kw, na=False)]
            if not match.empty:
                r = match.iloc[0]
                results.append(f"Approximate Match: {r['normalized_crop'].capitalize()} ({r['normalized_disease'].capitalize()})")
                results.append(f"Solution: {r['natural_solution']}")
                break
        else:
            results.append("Information: No specific solution found in local database. Consult a specialist.")

    return "\n".join(results)

def get_plant_health_report(image_path: str) -> str:
    """Main entry point for AI Router. Processes image path and returns diagnosis."""
    if not image_path or not os.path.exists(image_path):
        return "Error: Provided image path is invalid or missing."

    frame = cv2.imread(image_path)
    if frame is None:
        return "Error: Could not decode image file."

    if is_blurry(frame):
        return "Feedback: The image is too blurry. Please take a steady photo."

    verified_crop = is_crop_image(frame)
    return predict_frame(frame, is_verified_crop=verified_crop)

if __name__ == "__main__":
    # Internal validation test
    print("Testing Plant Disease Detection Module...")
    # Test with invalid path to ensure graceful error handling
    result = get_plant_health_report("non_existent_image.jpg")
    print(f"Validation Result (Expected Error): {result}")

        