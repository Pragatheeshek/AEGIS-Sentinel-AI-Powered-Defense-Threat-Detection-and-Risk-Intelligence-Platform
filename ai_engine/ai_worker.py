import sqlite3
import time
import os
import sys

# Add parent and current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from inference.risk_prediction import predict_risk
from inference.threat_detection import detect_threat_pattern

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "aegis_local.db")

def run_worker():
    print(f"AI Worker started. Monitoring {DB_PATH}...")
    
    while True:
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()

            # Find reports that haven't been analyzed yet
            cursor.execute(""" 
            SELECT id, signal_strength, object_speed, location_risk, weapon_detected, source_type, description, sector_id
            FROM intelligence_reports 
            WHERE id NOT IN (SELECT report_id FROM threat_analysis_results) 
            """) 

            rows = cursor.fetchall() 

            if rows:
                print(f"Worker: Found {len(rows)} new reports to analyze.")

            for row in rows: 
                report_id = row[0] 
                
                # Mapping the database fields to the AI model input format
                data = { 
                    "radar_signal": row[1], 
                    "object_speed": row[2], 
                    "location_risk": row[3], 
                    "previous_incident": 0, 
                    "encryption_match": row[4],
                    "data_source": row[5],
                    "raw_message": row[6],
                    "sector_id": f"Sector-{row[7]}"
                } 

                # Perform AI Analysis using existing internal services
                risk_prediction = predict_risk(data)
                pattern_detection = detect_threat_pattern(data)
                
                # Calculate combined threat score (using logic similar to main.py)
                threat_score = min(100.0, risk_prediction['raw_score'])

                # Save the result to the analysis table
                cursor.execute(""" 
                INSERT INTO threat_analysis_results (report_id, predicted_risk, threat_score) 
                VALUES (?, ?, ?) 
                """, (report_id, risk_prediction["risk_level"], threat_score)) 

                print(f"Worker: Analyzed report {report_id} -> {risk_prediction['risk_level']} (Score: {threat_score})")
                conn.commit() 

            conn.close() 
        except Exception as e:
            print(f"Worker Error: {e}")
            
        time.sleep(5) 

if __name__ == "__main__":
    run_worker()
