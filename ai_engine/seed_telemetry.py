import sqlite3
import random
from datetime import datetime, timedelta

DB_PATH = "p:/AEGIS Defense _ Threat Detection System/state/v3/d1/miniflare-D1DatabaseObject/76b2179043e7b273f47e00574f5e5aec5ef9a66c9906f3863e4ec43221ad87a6.sqlite"

def seed_database():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        print("Seeding Automated Telemetry Data...")

        # 1. Seed Signal Telemetry (Low, Med, High risk examples)
        signals = [
            (2.4, -75.0, 20.0, 'QAM', 'ENCRYPTED', 0.1),    # Normal WiFi/Comms
            (35.2, -35.0, 150.0, 'PSK', 'PLAINTEXT', 0.8), # HIGH RISK: High Freq + Strong + Wide BW
            (12.5, -60.0, 40.0, 'FM', 'ENCRYPTED', 0.3),    # Medium Risk
        ]
        cursor.executemany("""
            INSERT INTO signal_telemetry (frequency_ghz, signal_strength_dbm, bandwidth_mhz, modulation_type, encryption_status, interference_level)
            VALUES (?, ?, ?, ?, ?, ?)
        """, signals)

        # 2. Seed Radar Telemetry
        radars = [
            ('Aircraft', 450.0, 5000.0, 15.0, 120.0, 50.0, 'STABLE'),   # Normal
            ('UAV', 950.0, 50.0, 0.05, 210.0, 5.0, 'ACQUIRING'),       # HIGH RISK: Fast + Low Alt + Stealth
            ('Unknown', 1200.0, 200.0, 0.01, 180.0, 25.0, 'STABLE'),   # HIGH RISK: Missile profile
        ]
        cursor.executemany("""
            INSERT INTO radar_telemetry (object_type, object_speed_kmh, altitude_m, rcs_sqm, bearing_deg, distance_km, tracking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, radars)

        # 3. Seed Satellite Telemetry
        satellites = [
            (50.0, 'Optical', 10.0, 2, 'NORMAL', 34.0522, -118.2437),
            (30.0, 'IR', 5.0, 12, 'HIGH', 34.0522, -118.2437),         # HIGH RISK: Thermal spike + Multiple objects
        ]
        cursor.executemany("""
            INSERT INTO satellite_telemetry (image_resolution_cm, spectral_band, cloud_cover_pct, detected_objects_count, thermal_signature_level, coordinates_lat, coordinates_lon)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, satellites)

        # 4. Seed Communication Logs
        comms = [
            ('STATION_ALPHA', 'Routine patrol completed. Sector clear.', 'ROUTINE', True, 'English'),
            ('SAT_LINK_04', 'Technical breach detected in satellite uplink encryption.', 'FLASH', False, 'English'), # HIGH RISK
            ('SENSOR_NET', 'Unidentified signal frequency spike in 35GHz band.', 'URGENT', True, 'English'),
        ]
        cursor.executemany("""
            INSERT INTO communication_logs (source_id, message_content, priority_level, auth_token_valid, detected_language)
            VALUES (?, ?, ?, ?, ?)
        """, comms)

        conn.commit()
        print("Database seeding completed successfully.")
        conn.close()
    except Exception as e:
        print(f"Error seeding database: {e}")

if __name__ == "__main__":
    seed_database()
