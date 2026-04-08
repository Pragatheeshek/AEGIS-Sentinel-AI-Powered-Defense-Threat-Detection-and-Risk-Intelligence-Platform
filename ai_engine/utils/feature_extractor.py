import numpy as np

def extract_features(data):
    """
    Extracts features from surveillance data.
    """
    radar_signal = data.get('radar_signal', 0) / 100.0
    object_speed = data.get('object_speed', 0) / 150.0
    encryption_match = data.get('encryption_match', 0)
    previous_incident = data.get('previous_incident', 0)
    location_risk = data.get('location_risk', 0) / 3.0
    border_distance = data.get('border_distance', 50) / 200.0
    
    # Movement Pattern Encoding
    pattern = data.get('movement_pattern', 'linear')
    pattern_map = {
        'loitering': 0.9,
        'zigzag': 0.8,
        'hovering': 0.7,
        'linear': 0.4
    }
    movement_score = pattern_map.get(pattern, 0.5)
    
    # Time of Detection (Night Activity)
    hour = data.get('time_of_detection', 12)
    night_activity = 1.0 if (hour >= 20 or hour <= 5) else 0.0
    
    return np.array([
        radar_signal, object_speed, encryption_match, previous_incident,
        location_risk, border_distance, movement_score, night_activity
    ])
