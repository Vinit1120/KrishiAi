"""
Mandi Price Training Script
Fetches data from the Agmarknet API, preprocesses it, and trains a RandomForestRegressor for price prediction.
"""

import os
import requests
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from dotenv import load_dotenv

# Load credentials from .env
load_dotenv()
MANDI_API_KEY = os.getenv("MANDI_API_KEY")
MANDI_URL = os.getenv("MANDI_URL")

# --- DYNAMIC PATH CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_DIR = os.path.join(BASE_DIR, "models", "mandi_price")
MODEL_PATH = os.path.join(MODEL_DIR, "mandi_price.joblib")
ENCODER_PATH = os.path.join(MODEL_DIR, "encoders.joblib")

def fetch_data(total_records: int = 30000):
    """Fetches historical price data from the Agmarknet API in batches."""
    try:
        print(f"[INFO] Fetching {total_records} records from API...")
        df_list = []
        for offset in range(0, total_records, 10000):
            params = {
                "api-key": MANDI_API_KEY,
                "format": "json",
                "limit": 10000,
                "offset": offset
            }
            res = requests.get(MANDI_URL, params=params, timeout=90)
            res.raise_for_status()
            records = res.json().get("records", [])
            if not records:
                break
            df_list.append(pd.DataFrame(records))
            
        if not df_list:
            return None
        return pd.concat(df_list, ignore_index=True)

    except Exception as e:
        print(f"[ERROR] Data acquisition failed: {e}")
        return None

def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    """Cleans raw API data, handles outliers, and performs feature engineering."""
    df.columns = [c.strip().lower() for c in df.columns]

    # Convert prices to numeric and drop invalid rows
    df["modal_price"] = pd.to_numeric(df["modal_price"], errors="coerce")
    df = df.dropna(subset=["modal_price"])

    # Outlier removal (1st to 99th percentile)
    low, high = df["modal_price"].quantile([0.01, 0.99])
    df = df[(df["modal_price"] >= low) & (df["modal_price"] <= high)]

    # Standardize text columns
    for col in ["state", "district", "commodity", "variety"]:
        df[col] = df[col].astype(str).str.lower().str.strip()

    # Date feature engineering
    df["arrival_date"] = pd.to_datetime(df["arrival_date"], format="mixed", errors="coerce", dayfirst=True)
    df = df.dropna(subset=["arrival_date"])

    df["month"] = df["arrival_date"].dt.month
    df["year"] = df["arrival_date"].dt.year

    # Cyclic month encoding
    df["month_sin"] = np.sin(2 * np.pi * df["month"] / 12)
    df["month_cos"] = np.cos(2 * np.pi * df["month"] / 12)

    return df

def train():
    """Main pipeline for model training and artifact serialization."""
    df = fetch_data()

    if df is None or df.empty:
        print("[ABORT] No data available for training.")
        return

    print("[INFO] Preprocessing...")
    df = preprocess(df)

    # Encoding categorical features
    encoders = {}
    for col in ["state", "district", "commodity", "variety"]:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le

    X = df[["state", "district", "commodity", "variety", "year", "month_sin", "month_cos"]]
    y = np.log1p(df["modal_price"])  # Log transform for price stability

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("[INFO] Training RandomForest Regressor...")
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=12,
        random_state=42
    )

    model.fit(X_train, y_train)

    # Evaluation
    train_score = model.score(X_train, y_train)
    test_score = model.score(X_test, y_test)
    print(f"[STATUS] Train R2: {train_score:.4f} | Test R2: {test_score:.4f}")

    # Persistence
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump(encoders, ENCODER_PATH)

    print(f"[SUCCESS] Model artifacts stored in {MODEL_DIR}")

if __name__ == "__main__":
    train()

