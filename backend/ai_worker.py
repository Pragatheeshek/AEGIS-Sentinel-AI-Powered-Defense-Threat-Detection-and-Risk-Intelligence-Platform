import sqlite3
import time
import os
import sys
import json

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.services.prediction_service import predict_threat

# D1 Local Database Path
D1_DB_PATH = r"P:\AEGIS Defense _ Threat Detection System\.wrangler\state\v3\d1\miniflare-D1DatabaseObject\76b2179043e7b273f47e00574f5e5aec5ef9a66c9906f3863e4ec43221ad87a6.sqlite"

def run_worker():
    print(f"AI Worker: Starting... Monitoring D1 at {os.path.basename(D1_DB_PATH)}")
    
    while True:
        try:
            conn = sqlite3.connect(D1_DB_PATH)
            cursor = conn.cursor()

            # Select reports from intelligence_reports that haven't been analyzed yet
            cursor.execute("""
            SELECT id, sector_id, source_type, description, signal_strength, object_speed, location_risk, weapon_detected
            FROM intelligence_reports
            WHERE id NOT IN (SELECT report_id FROM threat_analysis)
            """)

            rows = cursor.fetchall()

            for row in rows:
                report_id = row[0]
                sector_id = row[1]
                source_type = row[2]
                description = row[3]
                
                data = {
                    "radar_signal": row[4],
                    "object_speed": row[5],
                    "location_risk": row[6],
                    "previous_incident": 0,
                    "encryption_match": row[7],
                    "data_source": source_type,
                    "raw_message": description
                }

                # Use the prediction service logic
                result = predict_threat(data)

                # 1. Log into threat_analysis (the audit table from Method 1)
                cursor.execute("""
                INSERT INTO threat_analysis (report_id, predicted_risk, threat_score)
                VALUES (?, ?, ?)
                """, (report_id, result["risk_level"], result["threat_score"]))

                # 2. Log into threat_scans (the table the dashboard uses)
                cursor.execute("""
                INSERT INTO threat_scans (
                    sector_id, officer_name, radar_signal, object_speed, encryption_match,
                    previous_incident, location_risk, risk_level, threat_score, raw_score, suggestions,
                    data_source, signal_frequency, signal_strength, breach_type, raw_message, detected_keywords
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    sector_id,
                    "AI_WORKER_PILOT",
                    data["radar_signal"],
                    data["object_speed"],
                    data["encryption_match"],
                    0,
                    data["location_risk"],
                    result["risk_level"],
                    result["threat_score"],
                    float(result["threat_score"]) / 100.0,
                    json.dumps(result.get("suggestions", ["AI Analysis Complete"])),
                    source_type,
                    0.0, # signal_frequency
                    data["radar_signal"], # signal_strength
                    "none",
                    description,
                    json.dumps([description])
                ))

                print(f"AI Worker: Analyzed report {report_id} for {sector_id} -> {result['risk_level']} (Score: {result['threat_score']})")
                conn.commit()

            conn.close()
        except Exception as e:
            print(f"AI Worker Error: {e}")

        time.sleep(5)

if __name__ == "__main__":
    run_worker()
