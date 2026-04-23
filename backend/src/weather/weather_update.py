"""
Weather Information Module
Interacts with the WeatherAPI to fetch real-time weather and forecasts for agricultural planning.
"""

import requests
import os
from dotenv import load_dotenv
from typing import Dict, Any, Union

# Load environment variables
load_dotenv()
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
WEATHER_URL = os.getenv("WEATHER_URL")

def get_current_weather(city: str) -> Union[Dict[str, Any], str]:
    """
    Fetches real-time weather metrics for a specified city.
    Returns a dictionary of metrics or an error string.
    """
    if not WEATHER_API_KEY or not WEATHER_URL:
        return "Error: Weather API credentials missing."

    try:
        url = f"{WEATHER_URL}/current.json?key={WEATHER_API_KEY}&q={city}&aqi=no"
        response = requests.get(url, timeout=10)
        
        # Parse JSON even if status is not 200 to get API error messages
        data = response.json()
        if response.status_code != 200:
            if "error" in data and "no matching location" in data["error"]["message"].lower():
                return "📍 Sorry, I couldn't find a matching location. Please try a nearby major city or district."
            return f"Weather API Error: {data.get('error', {}).get('message', 'Unknown error')}"
        
        return {
            "city": data["location"]["name"],
            "region": data["location"]["region"],
            "country": data["location"]["country"],
            "temp_c": data["current"]["temp_c"],
            "humidity": data["current"]["humidity"],
            "wind_kph": data["current"]["wind_kph"],
            "condition": data["current"]["condition"]["text"]
        }
    except Exception as e:
        return f"Weather Service unavailable: Please try again later."

def get_forecast_weather(city: str, days: int = 3) -> Union[Dict[str, Any], str]:
    """
    Retrieves multi-day forecast and weather alerts for a specified city.
    """
    if not WEATHER_API_KEY or not WEATHER_URL:
        return "Error: Weather API credentials missing."

    try:
        url = f"{WEATHER_URL}/forecast.json?key={WEATHER_API_KEY}&q={city}&days={days}&aqi=no&alerts=yes"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()

        if "error" in data:
            return f"Forecast API Error: {data['error']['message']}"

        forecast_list = []
        for day in data["forecast"]["forecastday"]:
            forecast_list.append({
                "date": day["date"],
                "max_temp": day["day"]["maxtemp_c"],
                "min_temp": day["day"]["mintemp_c"],
                "avg_humidity": day["day"]["avghumidity"],
                "condition": day["day"]["condition"]["text"],
                "rain_chance": day["day"].get("daily_chance_of_rain", 0)
            })
        
        alerts = data.get("alerts", {}).get("alert", [])
        return {"forecast": forecast_list, "alerts": alerts}
    except Exception as e:
        return f"Forecast Failure: {str(e)}"

if __name__ == "__main__":
    # Internal test mode
    print("Testing Weather Module Integration...")
    city_test = "New Delhi"
    current = get_current_weather(city_test)
    print(f"Current Weather for {city_test}: {current}")