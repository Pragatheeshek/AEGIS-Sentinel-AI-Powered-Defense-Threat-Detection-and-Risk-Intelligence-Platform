import os
import sys
import sqlite3
import threading
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
from datetime import datetime

# Add current directory and parent directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from inference.risk_prediction import predict_risk
from inference.threat_detection import detect_threat_pattern
from inference.ai_response_generator import generate_ai_response
from backend.ai_worker import run_worker

app = FastAPI(title="AEGIS AI Engine API", version="1.0.0")

# Start AI Background Worker
@app.on_event("startup")
def startup_event():
    print("Main: Starting AI Background Worker thread...")
    worker_thread = threading.Thread(target=run_worker, daemon=True)
    worker_thread.start()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# D1 Local Database Connection
LOCAL_DB_PATH = r"P:\AEGIS Defense _ Threat Detection System\.wrangler\state\v3\d1\miniflare-D1DatabaseObject\76b2179043e7b273f47e00574f5e5aec5ef9a66c9906f3863e4ec43221ad87a6.sqlite"

def log_to_local_sqlite(data: SurveillanceData, result: dict):
    """
    Logs analysis results to the local SQLite database (D1).
    """
    try:
        conn = sqlite3.connect(LOCAL_DB_PATH)
        cursor = conn.cursor()
        
        # Log into threat_scans (the table the dashboard uses)
        cursor.execute("""
            INSERT INTO threat_scans (
                sector_id, officer_name, radar_signal, object_speed, encryption_match,
                previous_incident, location_risk, risk_level, threat_score, raw_score, suggestions,
                data_source, signal_frequency, signal_strength, breach_type, raw_message, detected_keywords
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data.sector_id or "ALPHA-7",
            data.officer_name or "API_MANUAL",
            data.radar_signal or 0.0,
            data.object_speed or 0.0,
            data.encryption_match or 0,
            data.previous_incident or 0,
            data.location_risk or 1,
            result['risk_level'],
            result['threat_score'],
            result['raw_score'],
            json.dumps(result['suggestions']),
            data.data_source or "radar",
            data.signal_frequency or 0.0,
            data.signal_strength or 0.0,
            data.breach_type or "none",
            data.raw_message or "Manual Request",
            json.dumps(result.get('detected_keywords', []))
        ))
            
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Logging error: {e}")

class SurveillanceData(BaseModel):
    # Base fields
    radar_signal: Optional[float] = 50.0
    object_speed: Optional[float] = 0.0
    encryption_match: Optional[int] = 1
    previous_incident: Optional[int] = 0
    location_risk: Optional[int] = 1
    sector_id: Optional[str] = "ALPHA-7"
    officer_name: Optional[str] = "Unknown"
    
    # Advanced Telemetry Fields
    data_source: Optional[str] = "radar"
    
    # Signal Telemetry
    signal_frequency: Optional[float] = 2.4
    signal_strength: Optional[float] = -70.0
    bandwidth_mhz: Optional[float] = 20.0
    
    # Radar Telemetry
    altitude_m: Optional[float] = 1000.0
    rcs_sqm: Optional[float] = 1.0 # Radar Cross Section
    
    # Satellite Telemetry
    detected_objects_count: Optional[int] = 0
    thermal_signature_level: Optional[str] = "NORMAL"
    image_resolution_cm: Optional[float] = 50.0
    
    # Comms Telemetry
    breach_type: Optional[str] = "none"
    raw_message: Optional[str] = None

class ThreatAnalysisResult(BaseModel):
    risk_level: str
    threat_score: float
    suggestions: List[str]
    raw_score: float
    confidence: float
    model_version: str
    threat_type: str
    anomaly_score: float
    recommendations: List[str]
    matched_pattern: Optional[str]
    timestamp: str
    detected_keywords: Optional[List[str]] = []

@app.get("/")
def read_root():
    return {"message": "AEGIS AI Engine API is running", "version": "1.0.0"}

@app.post("/predict", response_model=ThreatAnalysisResult)
async def predict_threat(data: SurveillanceData):
    try:
        # Convert Pydantic model to dict
        data_dict = data.dict()
        
        # 1. Predict Risk
        risk_prediction = predict_risk(data_dict)
        
        # 2. Detect Threat Pattern
        pattern_detection = detect_threat_pattern(data_dict)
        
        # 3. Generate AI Response
        ai_response = generate_ai_response(
            risk_prediction['risk_level'],
            pattern_detection['threat_type'],
            pattern_detection['anomaly_score']
        )
        
        # 4. Calculate Threat Score (scale 0-100)
        threat_score = min(100.0, risk_prediction['raw_score'])

        # 5. Generate AI Response Advice
        ai_response = generate_ai_response(risk_prediction['risk_level'], pattern_detection['threat_type'])
        
        result = {
            "risk_level": risk_prediction['risk_level'],
            "threat_score": threat_score,
            "suggestions": ai_response['suggestions'],
            "raw_score": risk_prediction['raw_score'],
            "confidence": risk_prediction['confidence'],
            "model_version": risk_prediction['model_version'],
            "threat_type": pattern_detection['threat_type'],
            "anomaly_score": pattern_detection['anomaly_score'],
            "recommendations": ai_response['recommendations'],
            "matched_pattern": pattern_detection['matched_pattern'],
            "timestamp": datetime.now().isoformat(),
            "detected_keywords": risk_prediction.get('detected_keywords', [])
        }
        
        # Log to local SQLite
        log_to_local_sqlite(data, result)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
