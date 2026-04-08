import sys
import os
import numpy as np

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.model_loader import load_pkl_model
from utils.feature_extractor import extract_features

# Global model instance
RISK_MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'risk_model.pkl')
risk_model = load_pkl_model(RISK_MODEL_PATH)

def evaluate_signal_risk(freq, strength, bandwidth):
    """
    Evaluates risk based on Signal Frequency, Strength, and Bandwidth.
    """
    risk = "LOW"
    score = 10.0
    
    # 1. Frequency Check
    # Signals above 30GHz (K-band/Ka-band) or below 0.1GHz (VLF) are suspicious
    if freq > 30.0 or freq < 0.1:
        risk = "HIGH"
        score = 85.0
    elif freq > 15.0:
        risk = "MEDIUM"
        score = 50.0
        
    # 2. Strength Check (Signal Spikes)
    # -90 to -70: Normal
    # -50 to -20: Very strong, likely close-range or high-power transmitter
    if strength > -40.0:
        risk = "HIGH"
        score = max(score, 90.0)
    elif strength > -60.0:
        risk = "MEDIUM"
        score = max(score, 60.0)
        
    # 3. Bandwidth Check (Broadband Jamming)
    # Standard comms are narrow. Wide bandwidth (>100MHz) indicates jamming or high-speed data.
    if bandwidth > 100.0:
        risk = "HIGH"
        score = max(score, 95.0)
        
    return risk, score

def evaluate_radar_risk(speed, altitude, rcs):
    """
    Evaluates risk based on Radar Cross Section (RCS), Speed, and Altitude.
    """
    # Small RCS (< 0.1) at high speed = Stealth Missile/Drone
    # Large RCS (> 10.0) at low altitude = Large transport or bomber
    if rcs < 0.1 and speed > 800.0:
        return "HIGH", 98.0
    if altitude < 100.0 and speed > 300.0:
        return "HIGH", 90.0
    if rcs > 20.0 and altitude < 500.0:
        return "MEDIUM", 65.0
    return "LOW", 10.0

def evaluate_satellite_risk(obj_count, thermal_level, resolution):
    """
    Evaluates risk based on Satellite Thermal Signatures and Object Counts.
    """
    if thermal_level == "HIGH" and obj_count > 5:
        return "HIGH", 92.0
    if obj_count > 20:
        return "MEDIUM", 70.0
    return "LOW", 15.0

def analyze_text_keywords(message):
    """
    Automatically detects keywords in raw messages to evaluate risk.
    Handles Radio spikes, Image gun detection, and Radar interruptions.
    """
    if not message:
        return [], "none"
    
    message = message.lower()
    high_risk_keywords = [
        "gun in hand", "has gun", "armed individual", "weapon detected", # Image Threats
        "frequency spike", "sudden spike", "abnormal strength", "jamming", # Radio Threats
        "vehicle interupted", "unauthorized vehicle", "evading tracking", # Radar Threats
        "technical breach", "unauthorized", "intrusion", "hostile", "breach"
    ]
    medium_risk_keywords = ["suspicious", "unidentified", "unknown", "anomaly", "tracking"]
    low_risk_keywords = ["maintenance", "routine", "patrol", "scheduled", "authorized", "nominal"]
    
    detected = []
    risk_eval = "none"
    
    for kw in high_risk_keywords:
        if kw in message:
            detected.append(kw)
            risk_eval = "HIGH"
            
    if risk_eval != "HIGH":
        for kw in medium_risk_keywords:
            if kw in message:
                detected.append(kw)
                risk_eval = "MEDIUM"
                
    if risk_eval == "none":
        for kw in low_risk_keywords:
            if kw in message:
                detected.append(kw)
                risk_eval = "LOW"
                
    return detected, risk_eval

def predict_risk(data):
    """
    Predicts risk level and probability using the risk model and automated telemetry logic.
    """
    data_source = data.get('data_source', 'radar')
    raw_message = data.get('raw_message', '')
    
    # 1. Source-Specific Automated Analysis
    automated_risk = "LOW"
    automated_score = 0.0
    
    if data_source == "signal":
        automated_risk, automated_score = evaluate_signal_risk(
            data.get('signal_frequency', 0.0),
            data.get('signal_strength', -70.0),
            data.get('bandwidth_mhz', 0.0)
        )
    elif data_source == "radar":
        automated_risk, automated_score = evaluate_radar_risk(
            data.get('object_speed', 0.0),
            data.get('altitude_m', 0.0),
            data.get('rcs_sqm', 1.0)
        )
    elif data_source == "satellite":
        automated_risk, automated_score = evaluate_satellite_risk(
            data.get('detected_objects_count', 0),
            data.get('thermal_signature_level', 'NORMAL'),
            data.get('image_resolution_cm', 50.0)
        )

    # 2. Keyword-based Text Analysis (Overlays on all sources)
    detected_keywords, text_risk = analyze_text_keywords(raw_message)
    
    # Logic: Text risk or Automated Telemetry risk takes precedence if HIGH
    final_risk = "LOW"
    final_score = 0.0
    
    if text_risk == "HIGH" or automated_risk == "HIGH":
        final_risk = "HIGH"
        final_score = max(automated_score, 90.0)
    elif text_risk == "MEDIUM" or automated_risk == "MEDIUM":
        final_risk = "MEDIUM"
        final_score = max(automated_score, 50.0)
    else:
        # Fallback to ML Model if no automated triggers
        features = extract_features(data).reshape(1, -1)
        if risk_model:
            prediction = risk_model.predict(features)[0]
            probability = risk_model.predict_proba(features)[0][1]
            final_risk = prediction
            final_score = round(probability * 10000) / 100
        else:
            final_risk = "LOW"
            final_score = 10.0

    return {
        'risk_level': final_risk,
        'raw_score': final_score,
        'confidence': 0.95,
        'model_version': 'aegis-automated-v3',
        'detected_keywords': detected_keywords
    }
