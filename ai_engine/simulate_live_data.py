import requests
import time
import random

API_URL = "http://localhost:8787/api/threat/predict" # Cloudflare Worker URL (proxies to AI Engine)

MESSAGES = [
    "THREAT DETECTED: Armed individual identified at perimeter. Subject has gun in hand. Immediate lockdown recommended.",
    "CRITICAL: Sudden frequency spike detected in 35GHz band. Signal strength highly abnormal (-25dBm). Jamming suspected.",
    "ALERT: Unauthorized vehicle interupted in sector ALPHA-7 at 120km/h. Evading radar tracking.",
    "Authorized personnel detected at Gate 2. Subject performing scheduled maintenance. Tools: Laptop, Screwdriver.",
    "Routine signal monitoring at 2.4GHz. All parameters within normal range. Status: Nominal.",
    "Security vehicle patrol in sector BRAVO-2 moving at 30km/h. Clearance valid. Status: Authorized.",
    "Technical breach detected in satellite uplink encryption. Hostile intrusion likely.",
    "Unidentified aircraft tracking along border. Bearing 180, speed 1200km/h. RCS: 0.01.",
]

def simulate_data():
    while True:
        try:
            source = random.choice(["satellite", "radar", "surveillance", "signal"])
            sector = random.choice(["ALPHA-7", "BRAVO-2", "CHARLIE-9", "DELTA-4"])
            msg = random.choice(MESSAGES)
            
            payload = {
                "sector_id": sector,
                "officer_name": "AI_SYSTEM_AUTO",
                "data_source": source,
                "raw_message": msg,
                "timestamp": datetime.now().isoformat()
            }
            
            # Source Specific Data Generation
            if source == "signal":
                # Generate high risk signals occasionally
                payload.update({
                    "signal_frequency": random.choice([2.4, 5.8, 35.2, 0.05]), # High and low spikes
                    "signal_strength": random.uniform(-90, -20), # -20 is a very strong spike
                    "bandwidth_mhz": random.choice([20, 40, 150, 200]) # >100 is high risk
                })
            elif source == "radar":
                # Generate stealth or missile profiles
                payload.update({
                    "object_speed": random.choice([400, 800, 1200, 1500]), # >1200 is missile
                    "altitude_m": random.choice([50, 500, 5000, 10000]), # <100 is nap-of-earth
                    "rcs_sqm": random.choice([0.01, 0.1, 1.0, 20.0]) # <0.1 is stealth
                })
            elif source == "satellite":
                payload.update({
                    "detected_objects_count": random.randint(0, 25),
                    "thermal_signature_level": random.choice(["LOW", "NORMAL", "HIGH"]),
                    "image_resolution_cm": 30.0
                })
            
            print(f"\n[AUTO-FEED] Source: {source.upper()} | Sector: {sector}")
            print(f"  Message: {msg}")
            
            response = requests.post(API_URL, json=payload)
            if response.status_code == 200:
                result = response.json()
                print(f"  AI ANALYSIS: {result['risk_level']} ALERT | Score: {result['threat_score']}%")
                if result.get('detected_keywords'):
                    print(f"  KEYWORDS: {', '.join(result['detected_keywords'])}")
            else:
                print(f"  ERROR: {response.status_code}")
                
        except Exception as e:
            print(f"  Simulation error: {e}")
            
        time.sleep(8) # Live feed every 8 seconds

if __name__ == "__main__":
    print("Starting Live Data Simulation...")
    simulate_data()
