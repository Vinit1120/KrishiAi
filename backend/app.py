from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
from typing import Optional
import json
from pydantic import BaseModel

class RecommendationRequest(BaseModel):
    n: float
    p: float
    k: float
    temp: float
    humidity: float
    ph: float
    rainfall: float

class RotationRequest(BaseModel):
    n: float
    p: float
    k: float
    previous_crop: str

class MandiRequest(BaseModel):
    state: str
    district: str
    commodity: str

# Import backend modules
from src.ai_router import process_query
from src.crop_recommendation.crop_recommendation import get_recommendation
from src.crop_rotation.crop_rotation import get_rotation_recommendation
from src.weather.weather_update import get_current_weather, get_forecast_weather
from src.mandi_price.crop_price_prediction import get_mandi_price_report
from src.disease_and_fertilizer.disease_and_fertilizer import get_plant_health_report
from src.ai_router import ask_groq

app = FastAPI(title="KhetSaathiAI Backend API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
async def root():
    return {"message": "KhetSaathiAI Backend API is running"}

@app.post("/api/translate")
async def translate(data: dict):
    text = data.get("text")
    target_lang = data.get("targetLanguageCode", "hi")
    
    if not text:
        return {"translatedText": ""}
        
    prompt = f"Translate the following text to the language with code '{target_lang}'. Return ONLY the translated text, no explanation.\n\nText: {text}"
    translated = ask_groq(prompt, system_prompt="You are a professional translator for agricultural content.")
    
    # Simple cleanup in case LLM adds quotes
    translated = translated.strip().strip('"').strip("'")
    
    return {"translatedText": translated}

@app.post("/api/translate-batch")
async def translate_batch(data: dict):
    texts_dict = data.get("texts", {})
    target_lang = data.get("targetLanguageCode", "hi")
    
    if not texts_dict:
        return {"translations": {}}
        
    # We'll use a single prompt for batch translation to be efficient
    keys = list(texts_dict.keys())
    values = list(texts_dict.values())
    
    formatted_texts = "\n".join([f"{i}: {val}" for i, val in enumerate(values)])
    
    prompt = f"Translate these agricultural phrases to language code '{target_lang}'. Maintain the index numbering (e.g., '0: [translation]'). Return ONLY the numbered list.\n\nPhrases:\n{formatted_texts}"
    
    raw_response = ask_groq(prompt, system_prompt="You are a professional agricultural translator. Return exactly one line per input.")
    
    results = {}
    lines = raw_response.strip().split('\n')
    for line in lines:
        try:
            if ':' in line:
                idx_str, trans = line.split(':', 1)
                idx = int(idx_str.strip())
                if 0 <= idx < len(keys):
                    results[keys[idx]] = trans.strip().strip('"').strip("'")
        except:
            continue
            
    # Fallback for any failed translations
    for key in keys:
        if key not in results:
            results[key] = texts_dict[key]
            
    return {"translations": results}

from typing import Optional, List, Any, Dict

class ChatRequest(BaseModel):
    query: str
    language: Optional[str] = "English"
    history: Optional[List[Dict[str, Any]]] = []

@app.post("/api/chat/json")
async def chat_json(data: ChatRequest):
    try:
        response = process_query(data.query, history=data.history, target_language=data.language)
        return {"response": response}
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat(
    query: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    data: Optional[str] = Form(None),
    language: Optional[str] = Form(None)
):
    # Handle JSON if provided in body or form
    query_text = query
    history = []
    lang = language or "English"
    
    if data:
        try:
            json_data = json.loads(data)
            if not query_text:
                query_text = json_data.get("query")
            history = json_data.get("history", [])
        except:
            pass

    image_path = None
    if image:
        try:
            os.makedirs(UPLOAD_DIR, exist_ok=True)
            # Use timestamp to ensure uniqueness and prevent caching issues
            timestamp = int(time.time() * 1000)
            unique_filename = f"upload_{timestamp}_{image.filename}"
            image_path = os.path.join(UPLOAD_DIR, unique_filename)
            with open(image_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
        except Exception as e:
            print(f"File Save Error: {e}")
            return {"response": "Error: Could not save the uploaded image."}
    
    try:
        # Check if language is provided in JSON data as fallback
        if data:
            try:
                json_data = json.loads(data)
                lang = json_data.get("language", lang)
            except:
                pass
        
        response = process_query(query_text or "", history=history, image_path=image_path, target_language=lang)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if image_path and os.path.exists(image_path):
            os.remove(image_path)

@app.post("/api/recommendation")
async def recommendation(data: RecommendationRequest):
    try:
        result = get_recommendation(data.n, data.p, data.k, data.temp, data.humidity, data.ph, data.rainfall)
        return {"recommendation": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/rotation")
async def rotation(data: RotationRequest):
    try:
        result = get_rotation_recommendation(data.n, data.p, data.k, data.previous_crop)
        return {"recommendation": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/weather/{city}")
async def weather(city: str):
    try:
        current = get_current_weather(city)
        forecast = get_forecast_weather(city)
        return {
            "current": current,
            "forecast": forecast
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/mandi")
async def mandi_price(data: MandiRequest):
    try:
        result = get_mandi_price_report(data.state, data.district, data.commodity)
        return {"report": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/disease")
async def disease_detection(
    image: UploadFile = File(...)
):
    image_path = os.path.join(UPLOAD_DIR, image.filename)
    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    try:
        report = get_plant_health_report(image_path)
        return {"report": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(image_path):
            os.remove(image_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, workers=1)
