import sys
import os

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def generate_ai_response(risk_level, threat_type, anomaly_score):
    """
    Generates AI-driven recommendations and suggestions.
    """
    recommendations = []
    suggestions = []
    
    if risk_level == "HIGH":
        recommendations.append("SCRAMBLE_INTERCEPTORS")
        recommendations.append("INITIATE_LOCKDOWN")
        suggestions.append("Immediate tactical response recommended")
        suggestions.append("Verify encryption keys for all nearby assets")
    elif risk_level == "MEDIUM":
        recommendations.append("ENHANCED_SURVEILLANCE")
        recommendations.append("SIGNAL_TRACKING_ON")
        suggestions.append("Monitor movement patterns closely")
        suggestions.append("Alert nearby sector commanders")
    else:
        recommendations.append("ROUTINE_MONITORING")
        suggestions.append("No immediate threat detected")
        
    if threat_type == "JAMMING_ATTEMPT":
        recommendations.append("SWITCH_TO_REDUNDANT_COMMUNICATION")
        suggestions.append("Potential signal jamming detected")
    elif threat_type == "EVASIVE_MANEUVER":
        recommendations.append("TRACKING_LOCK_ON_OBJECT")
        suggestions.append("Evasive movement pattern detected")
        
    return {
        "recommendations": list(set(recommendations)),
        "suggestions": list(set(suggestions))
    }
