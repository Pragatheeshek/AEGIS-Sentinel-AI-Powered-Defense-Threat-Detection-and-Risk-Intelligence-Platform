import sqlite3
import random
import time
import os
import json

# D1 Local Database Path
D1_DB_PATH = r"P:\AEGIS Defense _ Threat Detection System\.wrangler\state\v3\d1\miniflare-D1DatabaseObject\76b2179043e7b273f47e00574f5e5aec5ef9a66c9906f3863e4ec43221ad87a6.sqlite"

sources = ["radio", "radar", "satellite", "camera"]
sectors = ["Alpha-7", "Bravo-3", "ALPHA-1", "BETA-2", "GAMMA-3"]
officers = ["AI_PILOT_1", "AI_PILOT_2", "Officer Alpha", "Officer Bravo"]

descriptions = [
    "person holding rifle",
    "sudden radio spike",
    "unknown fast object",
    "suspicious vehicle",
    "drone detected"
]

def run_simulator():
    print(f"Sensor Simulator: Starting... Monitoring D1 at {os.path.basename(D1_DB_PATH)}")
    
    while True:
        try:
            conn = sqlite3.connect(D1_DB_PATH)
            cursor = conn.cursor()

            # Generate random telemetry
            radar_signal = random.randint(20, 100)
            object_speed = random.randint(0, 150)
            encryption_match = random.randint(0, 1)
            location_risk = random.randint(1, 3)
            data_source = random.choice(sources)
            raw_message = random.choice(descriptions)
            sector_id = random.choice(sectors)
            officer_name = random.choice(officers)
            
            # Simple simulation logic for risk level and score
            risk_level = "LOW"
            threat_score = 10
            if encryption_match == 1 or radar_signal > 80:
                risk_level = "HIGH"
                threat_score = random.randint(85, 100)
            elif radar_signal > 50:
                risk_level = "MEDIUM"
                threat_score = random.randint(50, 80)

            # Insert into intelligence_reports table (raw data)
            cursor.execute("""
            INSERT INTO intelligence_reports 
            (sector_id, source_type, event_type, description, signal_strength, object_speed, location_risk, weapon_detected, risk_level)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                sector_id,
                data_source,
                "sensor_event",
                raw_message,
                float(radar_signal),
                float(object_speed),
                location_risk,
                encryption_match,
                "UNKNOWN"
            ))

            conn.commit()
            print(f"Sensor Simulator: Inserted raw report for {sector_id} at {time.strftime('%H:%M:%S')}")
            conn.close()
        except Exception as e:
            print(f"Sensor Simulator Error: {e}")

        time.sleep(3)

if __name__ == "__main__":
    run_simulator()
