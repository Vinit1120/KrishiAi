import pandas as pd
import joblib
from datetime import datetime

# Load model and encoders
model = joblib.load("price_predictor.pkl")
encoders = joblib.load("encoders.pkl")

# User input
state = input("Enter State: ")
district = input("Enter District: ")
crop = input("Enter Crop: ")
variety = input("Enter Variety: ")
month = int(input("Enter Month (1-12): "))
year = int(input("Enter Year: "))

# Encode input
features = {
    "state": encoders["state"].transform([state])[0],
    "district": encoders["district"].transform([district])[0],
    "commodity": encoders["commodity"].transform([crop])[0],
    "variety": encoders["variety"].transform([variety])[0],
    "month": month,
    "year": year
}

# Predict
X = pd.DataFrame([features])
pred_price = model.predict(X)[0]

print(f"💰 Predicted price for {crop} ({variety}) in {district}, {state} ({month}/{year}): ₹{int(pred_price)}")
