"""
AI Router Module
The central orchestrator for KhetSaathiAI.
"""

import os
import json
import requests
from dotenv import load_dotenv
from typing import Optional, Dict, Any, List

from src.crop_recommendation.crop_recommendation import get_recommendation
from src.crop_rotation.crop_rotation import get_rotation_recommendation
from src.weather.weather_update import get_current_weather
from src.mandi_price.crop_price_prediction import get_mandi_price_report
from src.disease_and_fertilizer.disease_and_fertilizer import get_plant_health_report

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

def ask_groq(prompt: str, system_prompt: str = "You are a helpful assistant.", json_mode: bool = False) -> str:
    if not GROQ_API_KEY: return "Error: GROQ API Key missing."
    headers = {"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}
    data = {
        "model": "llama-3.3-70b-versatile",
        "messages": [{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}],
        "temperature": 0
    }
    if json_mode: data["response_format"] = {"type": "json_object"}
    try:
        res = requests.post(GROQ_URL, json=data, headers=headers, timeout=15)
        res.raise_for_status()
        return res.json()['choices'][0]['message']['content']
    except Exception as e: return f"Error: {str(e)}"

ROUTER_PROMPT = """
Return JSON: {"intent": "...", "data": {"n": null, "p": null, "k": null, "temp": null, "humidity": null, "ph": null, "rainfall": null, "state": null, "district": null, "commodity": null, "city": null, "previous_crop": null}}
Intents: [plant_disease_detection, crop_recommendation, mandi_price, crop_rotation, weather_alert, general_advice]

STRICT RULES:
1. ALWAYS convert 'commodity', 'state', and 'district' to English in the "data" JSON.
2. ACCUMULATE: For both 'crop_recommendation' and 'crop_rotation', COMBINE soil values (N, P, K) and previous_crop from history with the current query.
3. EXTRACT: Find all mentioned entities (city, commodity, state, district, crops, values). If three numbers are given (e.g., '20 20 40'), map them to n, p, and k in order.
4. WEATHER: Use 'weather_alert' for weather queries. A 'city' must be a real town, village, or district name.
5. RECOMMENDATION: Use 'crop_recommendation' if soil nutrients (N,P,K) are mentioned OR if the user asks for crop 'recommendation', 'advice', or 'what to plant' in a general sense. This allows the system to ask for missing soil data.
6. ROTATION: Use 'crop_rotation' if the user mentions a 'previous crop', 'after', or 'rotation'.
7. UNRELATED: If the query is off-topic (not about farming, mandi, or weather), use 'general_advice'.
8. NO FLUFF: Only output facts and direct requests.
"""

def process_query(user_query: str, history: List[Dict[str, str]] = None, image_path: Optional[str] = None, target_language: str = "English") -> str:
    try:
        history = history or []
        
        if image_path:
            technical_report = get_plant_health_report(image_path)
            
            # Farmer-Friendly Transformation Prompt
            friendly_prompt = f"""
            Task: Convert this diagnosis into a CLEAR, SPACED-OUT report.
            Target Language: {target_language} (Strictly use ONLY this language)
            Technical Data: {technical_report}

            Guidelines:
            - IF REJECTED OR CONTAINS 'Rejected': 
               Provide ONLY this message translated into {target_language}: "No plant detected in the image. Please upload a valid crop image." 
               (e.g., for Hindi: "छवि में कोई पौधा नहीं मिला। कृपया एक वैध फसल की तस्वीर अपलोड करें।")
               DO NOT use icons, bullet points, or any structured format for rejection.
            
            - IF SUCCESS, use this EXACT format with line breaks (NO EMOJIS):
               Crop: [Crop Name]
               
               Issue: [1 simple sentence]
               
               Solutions:
               - Organic: [Suggest a real organic remedy if missing in data]
               - Chemical: [Suggest a real medicine/spray if missing in data]
               - Prevention: [Short tip]

            - IMPORTANT: DO NOT use any emojis like 🌾, ⚠️, ✅, etc. Use plain text headings only.
            - If translating to Hindi, use simple words like 'देसी उपाय' for Organic and 'दवाई या स्प्रे' for Chemical.
            - Be very direct. No technical codes.
            """
            
            friendly_advice = ask_groq(friendly_prompt, system_prompt="You are KhetSaathiAI Mitra, a wise and helpful agricultural expert for Indian farmers. Speak naturally.")
            
            # Precise Language Handling
            def get_clean_lang(lang):
                l = lang.split(' (')[0].strip().lower()
                print(f"DEBUG: Raw Language from UI: '{lang}' -> Cleaned: '{l}'")
                if l in ['hi', 'hindi']: return 'Hindi'
                return l.capitalize()

            clean_lang = get_clean_lang(target_language)
            print(f"DEBUG: Final Target Language for AI: {clean_lang}")
            
            # If not English, force translation
            if clean_lang != "English":
                return ask_groq(f"Translate to {clean_lang}. ONLY output the {clean_lang} translation. Preserve all emojis and values: {friendly_advice}", f"You are a translator into {clean_lang}.")
            return friendly_advice
        else:
            eng_query = ask_groq(user_query, "Translate to English. Preserve Indian geographic names, village names, and crop names as they are. Only the translation.") if user_query else ""

        # Intent Detection with International Catch
        is_international = any(word in user_query.lower() for word in ['america', 'usa', 'london', 'england', 'uk', 'canada', 'foreign', 'pakistan', 'china'])
        
        hist_str = "\n".join([f"{m['role']}: {m['content']}" for m in history[-3:]])
        
        # Smart History Reset: Detect task completion by looking for emojis or key headers
        last_ai_msg = history[-1]['content'] if history and history[-1]['role'] == 'assistant' else ""
        report_indicators = ["🌾", "🌦️", "💰", "Recommended Crop", "Market Price", "Weather Update"]
        is_final_report = any(indicator.lower() in last_ai_msg.lower() for indicator in report_indicators)
        
        is_location_only = len(eng_query.split()) <= 3 and any(word in eng_query.lower() for word in ['madhya', 'rajasthan', 'gujarat', 'uttar', 'bihar', 'punjab', 'haryana', 'maharashtra', 'indore', 'ujjain', 'udaipur', 'jaipur'])
        is_follow_up = any(word in eng_query.lower() for word in ['what about', 'how about', 'also', 'and', 'next', 'then', 'price of', 'weather of', 'bataye', 'batao', 'advice'])
        
        router_input = f"History:\n{hist_str}\nQuery: {eng_query}"
        if is_final_report and not is_location_only and not is_follow_up:
             router_input = f"History: (No previous agri-data provided. Start fresh)\nQuery: {eng_query}"

        intent_raw = ask_groq(router_input, ROUTER_PROMPT, json_mode=True)
        
        try:
            analysis = json.loads(intent_raw)
            intent = analysis.get("intent")
            data = analysis.get("data", {})
        except:
            intent = "general_advice"
            data = {}

        # 1. Execution
        result = ""
        if intent == "plant_disease_detection":
            result = "Please upload an image."
        elif intent == "crop_recommendation":
            if is_international: result = "Crop recommendations are currently optimized for Indian soil and climatic conditions."
            else:
                fields = ["n", "p", "k", "temp", "humidity", "ph", "rainfall"]
                mapping = {"n": "Nitrogen", "p": "Phosphorus", "k": "Potassium", "temp": "Temperature", "humidity": "Humidity", "ph": "pH", "rainfall": "Rainfall"}
                missing = [mapping.get(f, f.upper()) for f in fields if data.get(f) is None]
                if missing:
                    result = f"🌱 *Soil Data Needed*\nPlease provide: {', '.join(missing)}"
                else:
                    crop = get_recommendation(data['n'], data['p'], data['k'], data['temp'], data['humidity'], data['ph'], data['rainfall'])
                    result = (
                        f"🌾 Recommended Crop: *{crop.capitalize()}*."
                        f"\nBased on your data, {crop} is the most suitable choice."
                    )
        elif intent == "crop_rotation":
            if is_international: result = "Crop rotation advice is currently tailored for Indian agricultural cycles."
            else:
                fields = ["n", "p", "k", "previous_crop"]
                if any(data.get(f) is None for f in fields): result = "Please provide N, P, K, and Previous Crop."
                else: result = get_rotation_recommendation(data['n'], data['p'], data['k'], data['previous_crop'])
        elif intent == "mandi_price":
            if is_international: result = "Mandi price data is currently available only for Indian markets."
            else:
                if not data.get("state") or not data.get("district") or not data.get("commodity"):
                    result = "Please provide State, District, and Commodity name."
                else: result = get_mandi_price_report(data['state'], data['district'], data['commodity'])
        elif intent == "weather_alert":
            if not data.get("city"): result = "📍 Please provide a City Name for weather updates."
            else:
                w = get_current_weather(data['city'])
                if isinstance(w, str): result = w
                else:
                    # Country Guard: If it resolved to a foreign location (like Marietta for SPSU)
                    if w['country'].lower() != "india" and not is_international:
                        result = "📍 Please provide a more specific City Name for weather updates."
                    else:
                        result = (
                            f"🌦️ *{w['city']} Weather Update*\n"
                            f"🌡️ Temperature: {int(w['temp_c'])}°C\n"
                            f"☁️ Sky: {w['condition']}\n"
                            f"💧 Humidity: {w['humidity']}%"
                        )
        else:
            result = ask_groq(eng_query, "You are a professional agricultural encyclopedia. Give a direct, clinical, and extremely concise answer. No greetings, no suggestions, no fluff.")

        # Language Cleanup
        clean_lang = target_language.split(' (')[0] # 'Hindi (हिन्दी)' -> 'Hindi'

        # Final Translation Block
        def get_clean_lang(lang):
            l = lang.split(' (')[0].strip().lower()
            if l in ['hi', 'hindi']: return 'Hindi'
            return l.capitalize()

        clean_lang = get_clean_lang(target_language)

        if clean_lang == "English": return result
        return ask_groq(f"Translate to {clean_lang}. ONLY output the {clean_lang} translation. Preserve all emojis and values: {result}", f"You are a translator into {clean_lang}.")
    except Exception as e:
        return f"System Error: {str(e)}"
