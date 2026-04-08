import os
import sys

# Add the project root to path if needed to access existing models
# For now, we will use the logic directly or refer to existing one
# Based on the user's snippet, they want a function predict_threat(data)

def predict_threat(data):
    """
    Predicts threat level based on the input data.
    """
    radar_signal = data.get("radar_signal", 0)
    object_speed = data.get("object_speed", 0)
    location_risk = data.get("location_risk", 1)
    weapon_detected = data.get("encryption_match", 0) # Mapping encryption_match to weapon_detected as per ai_worker snippet

    # Basic logic for demonstration, similar to the existing AI logic
    threat_score = 0.0
    risk_level = "LOW"

    # Weapon detection is high risk
    if weapon_detected == 1:
        risk_level = "HIGH"
        threat_score = 95.0
    # High radar signal and high speed is high risk
    elif radar_signal > 80 and object_speed > 100:
        risk_level = "HIGH"
        threat_score = 90.0
    # High radar signal or speed is medium risk
    elif radar_signal > 60 or object_speed > 50:
        risk_level = "MEDIUM"
        threat_score = 60.0
    # Location risk multiplier
    if location_risk >= 3:
        threat_score = min(100.0, threat_score + 10.0)
        if threat_score > 80:
            risk_level = "HIGH"
        elif threat_score > 40:
            risk_level = "MEDIUM"

    return {
        "risk_level": risk_level,
        "threat_score": threat_score
    }
