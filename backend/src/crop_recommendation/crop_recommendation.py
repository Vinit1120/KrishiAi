"""
Crop Recommendation Module
Trains a RandomForest model to predict the most suitable crop based on soil and weather data.
"""

import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

# --- DYNAMIC PATH CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

DATA_PATH = os.path.join(BASE_DIR, "data", "crop", "crop_recommendation.csv")
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "models", "recommendation", "crop_recommendation.joblib")

def train_model():
    """Loads dataset, trains the RandomForest model, and saves the artifact."""
    
    if not os.path.exists(DATA_PATH):
        print(f"Error: Dataset not found at {DATA_PATH}")
        return None

    df = pd.read_csv(DATA_PATH)

    # Features and Target
    X = df.drop("label", axis=1)
    y = df["label"]

    # 80/20 Train-Test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Core Model (Do not change parameters)
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluation
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model trained successfully. Accuracy: {accuracy*100:.2f}%")

    # Final Save
    os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)
    joblib.dump(model, MODEL_SAVE_PATH)
    
    return model, df, X, y

def show_visualizations(df, model, X):
    """Generates analytical plots for crop distribution and feature importance."""
    
    # 1. Distribution
    plt.figure(figsize=(10,5))
    df['label'].value_counts().plot(kind='bar', color='skyblue')
    plt.title("Crop Label Distribution")
    plt.xticks(rotation=90)
    plt.tight_layout()
    plt.show()

    # 2. Correlation
    plt.figure(figsize=(10,8))
    sns.heatmap(df.drop("label", axis=1).corr(), annot=True, cmap='coolwarm')
    plt.title("Soil & Climate Correlation Heatmap")
    plt.show()

    # 3. Feature Importance
    importances = model.feature_importances_
    feat_df = pd.DataFrame({'Feature': X.columns, 'Importance': importances}).sort_values(by='Importance', ascending=False)
    plt.figure(figsize=(8,5))
    sns.barplot(x='Importance', y='Feature', data=feat_df, hue='Feature', palette='viridis', legend=False)
    plt.title("Key Factors for Recommendation")
    plt.show()

# --- INFERENCE ENGINE ---
def get_recommendation(n: float, p: float, k: float, temp: float, humidity: float, ph: float, rainfall: float):
    """Predicts a crop given soil and weather parameters. Returns predicted crop label."""
    if not os.path.exists(MODEL_SAVE_PATH):
        return "Error: Recommendation model artifact missing."

    try:
        model = joblib.load(MODEL_SAVE_PATH)
        
        # Create DataFrame with names to avoid UserWarning
        feature_names = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        input_df = pd.DataFrame([[n, p, k, temp, humidity, ph, rainfall]], columns=feature_names)
        
        prediction = model.predict(input_df)
        return prediction[0]
    except Exception as e:
        return f"Prediction Failure: {str(e)}"


if __name__ == "__main__":
    # Test script execution
    print("Testing Crop Recommendation System...")
    trained_model, data, features, labels = train_model()
    
    if trained_model:
        # Sample test prediction
        test_pred = get_recommendation(90, 42, 43, 20.8, 82.0, 6.5, 202.9)
        print(f"Sample Prediction (Rice Expected): {test_pred}")