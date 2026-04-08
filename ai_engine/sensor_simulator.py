import sqlite3
import random
import time
import os

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "aegis_local.db")

SOURCES = ["radio", "radar", "satellite", "camera"] 

DESCRIPTIONS = [ 
    "person holding rifle", 
    "sudden radio spike", 
    "unknown fast object", 
    "suspicious vehicle", 
    "drone detected",
    "unauthorized personnel at perimeter",
    "encrypted transmission intercepted",
    "high-speed projectile approaching border",
    "thermal signature detected in Sector 4",
    "armed drone hovering over restricted zone"
] 

def run_simulator():
    print(f"Sensor Simulator started. Generating data into {DB_PATH}...")
    
    while True: 
        try:
            conn = sqlite3.connect(DB_PATH) 
            cursor = conn.cursor() 

            # Generate random intelligence data
            sector_id = random.randint(1, 5)
            source = random.choice(SOURCES)
            desc = random.choice(DESCRIPTIONS)
            strength = random.randint(20, 100)
            speed = random.randint(0, 150)
            risk = random.randint(1, 3)
            weapon = 1 if "rifle" in desc or "armed" in desc or "weapon" in desc else 0

            cursor.execute(""" 
            INSERT INTO intelligence_reports 
            (sector_id, source_type, event_type, description, signal_strength, object_speed, location_risk, weapon_detected, risk_level) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) 
            """, ( 
                sector_id, 
                source, 
                "sensor_event", 
                desc, 
                strength, 
                speed, 
                risk, 
                weapon, 
                "UNKNOWN" 
            )) 

            conn.commit() 
            print(f"Simulator: New report from Sector {sector_id} via {source}: {desc}")
            conn.close() 
        except Exception as e:
            print(f"Simulator Error: {e}")

        time.sleep(3) 

if __name__ == "__main__":
    run_simulator()
