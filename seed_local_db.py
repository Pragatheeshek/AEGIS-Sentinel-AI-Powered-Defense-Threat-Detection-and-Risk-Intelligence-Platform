import sqlite3
import random
from datetime import datetime, timedelta

DB_PATH = "p:/AEGIS Defense _ Threat Detection System/aegis_local.db"

def seed_extensive_data():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Read schema
    with open("p:/AEGIS Defense _ Threat Detection System/aegis_local_schema.sql", "r") as f:
        schema = f.read()
    cursor.executescript(schema)

    print("Seeding Extensive Local Intelligence Data...")

    # 1. Seed Radio Signals (Text Format)
    radio_entries = []
    for i in range(100):
        is_threat = random.random() < 0.3
        if is_threat:
            freq = random.uniform(30.0, 45.0)
            desc = f"CRITICAL: Sudden frequency spike detected at {freq:.2f}GHz. Signal strength highly abnormal (-25dBm)."
            risk = "HIGH"
        else:
            freq = random.uniform(2.4, 5.8)
            desc = f"Routine signal monitoring at {freq:.2f}GHz. All parameters within normal range."
            risk = "LOW"
        radio_entries.append((f"Freq: {freq:.2f}GHz", desc, risk))
    
    cursor.executemany("INSERT INTO radio_signals (frequency_data, signal_description, risk_level) VALUES (?, ?, ?)", radio_entries)

    # 2. Seed Image Intelligence (Text Format)
    image_entries = []
    for i in range(100):
        is_threat = random.random() < 0.25
        if is_threat:
            objects = "Person, Gun, Mask"
            desc = "THREAT DETECTED: Armed individual identified at Gate 4. Subject has gun in hands. Immediate lockdown recommended."
            risk = "HIGH"
        else:
            objects = "Person, ID Badge, Tools"
            desc = "Authorized personnel detected at Gate 2. Subject performing scheduled maintenance."
            risk = "LOW"
        image_entries.append((desc, objects, risk))
    
    cursor.executemany("INSERT INTO image_intelligence (visual_description, object_list, risk_level) VALUES (?, ?, ?)", image_entries)

    # 3. Seed Radar Telemetry (Text Format)
    radar_entries = []
    for i in range(100):
        is_threat = random.random() < 0.3
        if is_threat:
            speed = random.randint(100, 150)
            desc = f"ALERT: Unauthorized vehicle interupted in sector ALPHA-7 at {speed}km/h. Evading radar tracking."
            profile = "Fast moving hostile vehicle"
            risk = "HIGH"
        else:
            speed = random.randint(20, 40)
            desc = f"Security vehicle patrol in sector BRAVO-2 moving at {speed}km/h. Clearance valid."
            profile = "Authorized patrol unit"
            risk = "LOW"
        radar_entries.append((desc, profile, risk))
    
    cursor.executemany("INSERT INTO radar_telemetry (movement_data, target_profile, risk_level) VALUES (?, ?, ?)", radar_entries)

    conn.commit()
    print(f"Successfully seeded {cursor.rowcount * 3} total entries across all intelligence formats.")
    conn.close()

if __name__ == "__main__":
    seed_extensive_data()
