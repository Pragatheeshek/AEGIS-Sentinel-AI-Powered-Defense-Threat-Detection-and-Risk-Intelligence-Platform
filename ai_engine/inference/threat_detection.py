import sys
import os

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.feature_extractor import extract_features

def detect_threat_pattern(data):
    """
    Detects patterns in surveillance data.
    """
    pattern = data.get('movement_pattern', 'linear')
    radar_signal = data.get('radar_signal', 0)
    object_speed = data.get('object_speed', 0)
    
    threat_type = "UNKNOWN"
    anomaly_score = 0.0
    matched_pattern = None
    
    if pattern == "zigzag" and radar_signal > 80:
        threat_type = "EVASIVE_MANEUVER"
        anomaly_score = 0.95
        matched_pattern = "ZIGZAG_HIGH_RADAR"
    elif pattern == "hovering" and object_speed < 10:
        threat_type = "LOITERING_UAV"
        anomaly_score = 0.85
        matched_pattern = "HOVER_LOW_SPEED"
    elif radar_signal > 90:
        threat_type = "JAMMING_ATTEMPT"
        anomaly_score = 0.9
        matched_pattern = "SIGNAL_INTERFERENCE"
    else:
        anomaly_score = 0.1
        matched_pattern = "NORMAL_PATROL"
        
    return {
        "threat_type": threat_type,
        "anomaly_score": anomaly_score,
        "matched_pattern": matched_pattern
    }
