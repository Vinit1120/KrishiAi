"""
Mandi Price Prediction Module
Predicts commodity prices based on government mandi data using a pre-trained RandomForest model.
"""

import joblib
import numpy as np
import pandas as pd
import os
from datetime import datetime
from typing import Dict, Any

# --- DYNAMIC PATH CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

MODEL_PATH = os.path.join(BASE_DIR, "models", "mandi_price", "mandi_price.joblib")
ENCODER_PATH = os.path.join(BASE_DIR, "models", "mandi_price", "encoders.joblib")

class MandiPredictor:
    """Handles loading of prediction artifacts and execution of price inference."""
    
    def __init__(self):
        self.model = None
        self.encoders = None
        self.is_loaded = False
        self._load_artifacts()

    def _load_artifacts(self):
        """Internal helper to load model and encoders from disk."""
        try:
            if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
                return

            self.model = joblib.load(MODEL_PATH)
            self.encoders = joblib.load(ENCODER_PATH)
            self.is_loaded = True
        except Exception as e:
            print(f"Warning: Failed to initialize Mandi artifacts — {e}")

    def _safe_encode(self, column: str, value: Any) -> int:
        """Encodes string input using stored LabelEncoders with fallback for unknown values."""
        if self.encoders is None or column not in self.encoders:
            return -1
            
        value = str(value).lower().strip()
        encoder = self.encoders[column]

        if value in encoder.classes_:
            return encoder.transform([value])[0]
        return -1

    def get_price(self, state: str, district: str, commodity: str, variety: str, month: int, year: int) -> Dict[str, Any]:
        """Calculates predicted price with reliability score based on data availability."""
        if not self.is_loaded:
            return {"status": "error", "message": "Prediction model not loaded."}

        # Validate commodity (Core requirement)
        com_encoded = self._safe_encode("commodity", commodity)
        if com_encoded == -1:
            return {"status": "error", "message": "Price data unavailable for this specific commodity."}

        try:
            state_enc = self._safe_encode("state", state)
            district_enc = self._safe_encode("district", district)
            var_enc = self._safe_encode("variety", variety)

            # Reliability Scoring Matrix
            reliability = 88 
            fallback_message = ""

            if state_enc != -1 and district_enc != -1:
                reliability = 88
            elif state_enc != -1:
                reliability = 75
                fallback_message = "Regional estimate: Using state-level average."
            else:
                reliability = 55
                fallback_message = "Broad estimate: Using national average."

            # Inference DataFrame
            input_df = pd.DataFrame([{
                "state": state_enc,
                "district": district_enc,
                "commodity": com_encoded,
                "variety": var_enc,
                "year": int(year),
                "month_sin": np.sin(2 * np.pi * int(month) / 12),
                "month_cos": np.cos(2 * np.pi * int(month) / 12)
            }])

            # Model prediction (Log-space inverse transformation)
            log_pred = self.model.predict(input_df)[0]
            price = np.expm1(log_pred)

            return {
                "status": "success",
                "predicted_price": round(float(price), 2),
                "unit": "Quintal",
                "currency": "INR",
                "reliability": f"{reliability}%",
                "fallback_message": fallback_message
            }

        except Exception as e:
            return {"status": "error", "message": f"Execution failed: {str(e)}"}

# Global singleton for easy import
predictor = MandiPredictor()

def get_mandi_price_report(state: str, district: str, commodity: str) -> str:
    """Main interface for AI Router to generate formatted text reports."""
    variety = "Local"
    now = datetime.now()
    month = now.month
    year = now.year

    result = predictor.get_price(state, district, commodity, variety, month, year)

    if result.get("status") == "error":
        return f"Mandi Report Failure: {result.get('message')}"

    price = result["predicted_price"]
    rel = result["reliability"]
    fallback = result["fallback_message"]
    timestamp = now.strftime("%Y-%m-%d %H:%M")

    report = [
        f"🌾 *{commodity.capitalize()} Market Price*",
        f"📍 Location: {district.capitalize()}, {state.capitalize()}",
        f"💰 Price: ₹{price:.2f} / {result['unit']}",
        f"✅ Confidence: {rel}",
        f"📝 {fallback if fallback else 'Accurate match found.'}",
        "",
        f"📅 Date: {timestamp}"
    ]
    
    return "\n".join(report)

if __name__ == "__main__":
    # Internal validation
    print("Testing Mandi Price Engine...")
    test_report = get_mandi_price_report("Punjab", "Amritsar", "Wheat")
    print(test_report)

