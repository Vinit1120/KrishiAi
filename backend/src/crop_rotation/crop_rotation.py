"""
Crop Rotation Module
Calculates the best next crop for soil health based on previous planting and NPK levels.
"""

import os
import pandas as pd
import numpy as np
import joblib
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

# --- DYNAMIC PATH CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

DATA_PATH = os.path.join(BASE_DIR, "data", "crop", "crop_rotation.csv")
MODEL_DIR = os.path.join(BASE_DIR, "models", "crop_rotation")
MODEL_PATH = os.path.join(MODEL_DIR, "rotation_legume.joblib")
ENCODER_PATH = os.path.join(MODEL_DIR, "rotation_label_encoder.joblib")

# --- HELPER FUNCTIONS ---

def simplify_crop(crop: str) -> str:
    """Categorizes crops into Cereals, Legumes, or Vegetables for rule-based rotation."""
    cereals = ["Rice", "Wheat", "Maize", "Bajra", "Barley"]
    legumes = ["Pigeon Pea", "Chickpea", "Groundnut", "Soybean"]
    
    if crop in cereals:
        return "Cereal"
    elif crop in legumes:
        return "Legume"
    else:
        return "Vegetable"

def next_category(current_cat: str) -> str:
    """Implements soil health logic: Legumes should follow Cereals."""
    if current_cat == "Cereal":
        return "Legume"
    elif current_cat == "Legume":
        return "Cereal"
    else:
        return "Cereal"

# --- CORE LOGIC ---

def train_rotation_model():
    """Trains a DecisionTree on historical crop data to recommend rotation patterns."""
    if not os.path.exists(DATA_PATH):
        print(f"Error: Dataset not found at {DATA_PATH}")
        return None

    df = pd.read_csv(DATA_PATH)
    df['original_crop'] = df['Crop_Planted (Action)']
    df['category'] = df['original_crop'].apply(simplify_crop)

    # Label Encoding
    le_crop = LabelEncoder()
    df['original_crop_encoded'] = le_crop.fit_transform(df['original_crop'])
    df['next_category'] = df['category'].apply(next_category)

    # Specifically filter data for Legume-rotation case
    legume_df = df[df['next_category'] == "Legume"]

    # Training Features
    features = ['Soil Nitrogen', 'Soil Phosphorus', 'Soil Potassium']
    X = legume_df[features]
    y = legume_df['original_crop_encoded']

    # 80/20 Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Core Model (Strictly no changes)
    model_legume = DecisionTreeClassifier(max_depth=5, random_state=42)
    model_legume.fit(X_train, y_train)

    # Evaluation
    y_pred = model_legume.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Rotation model trained. Legume accuracy: {accuracy*100:.2f}%")

    # Artifact Storage
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model_legume, MODEL_PATH)
    joblib.dump(le_crop, ENCODER_PATH)
    
    return model_legume

# --- INFERENCE ENGINE ---

def get_rotation_recommendation(n: float, p: float, k: float, current_crop_name: str) -> str:
    """Predicts a suitable rotation crop based on current planting and soil health."""
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
        return "Error: Rotation model artifacts missing."

    try:
        model = joblib.load(MODEL_PATH)
        le = joblib.load(ENCODER_PATH)

        # 1. Rule-based categorization
        current_category = simplify_crop(current_crop_name)
        next_cat = next_category(current_category)
        
        # 2. Features for inference
        sample_df = pd.DataFrame([{
            'Soil Nitrogen': n,
            'Soil Phosphorus': p,
            'Soil Potassium': k
        }])
        
        # 3. Model Prediction
        if next_cat == "Legume":
            pred_encoded = model.predict(sample_df)[0]
            return le.inverse_transform([pred_encoded])[0]
        else:
            return f"Suggested Category: {next_cat} (Optimized for soil nitrogen recovery)."
            
    except Exception as e:
        return f"Rotation Engine Error: {str(e)}"

if __name__ == "__main__":
    # Internal validation
    print("Testing Crop Rotation System...")
    if train_rotation_model():
        test_pred = get_rotation_recommendation(40, 50, 40, "Wheat")
        print(f"Input: Wheat | Predicted Rotation: {test_pred}")