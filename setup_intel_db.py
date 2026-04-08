import sqlite3
import os

DB_PATH = "p:/AEGIS Defense _ Threat Detection System/aegis_local.db"

def setup_intelligence_table():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Create Intelligence Table
    print("Creating intelligence_reports table...")
    cursor.execute(""" 
    CREATE TABLE IF NOT EXISTS intelligence_reports ( 
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        sector_id INTEGER, 
        source_type TEXT, 
        event_type TEXT, 
        description TEXT, 
        signal_strength REAL, 
        object_speed REAL, 
        location_risk INTEGER, 
        weapon_detected INTEGER, 
        risk_level TEXT 
    ) 
    """) 

    # 2. Create Threat Analysis table for the worker output if not exists
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS threat_analysis_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        report_id INTEGER,
        predicted_risk TEXT,
        threat_score REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(report_id) REFERENCES intelligence_reports(id)
    )
    """)

    # 3. Insert Intelligence Data 
    print("Seeding intelligence data...")
    data = [ 
    (1,'satellite','weapon_detection','person holding rifle near border',0,0,3,1,'HIGH'), 
    (2,'radio','signal_anomaly','unusual radio frequency spike detected',85,0,2,0,'MEDIUM'), 
    (1,'radar','unknown_object','fast moving unidentified object',60,130,3,0,'HIGH'), 
    (3,'satellite','vehicle_detection','suspicious vehicle parked near checkpoint',0,0,2,0,'MEDIUM'), 
    (2,'camera','weapon_detection','person carrying handgun in restricted zone',0,0,3,1,'HIGH'), 
    (4,'radio','signal_anomaly','sudden encrypted communication burst',90,0,2,0,'MEDIUM'), 
    (5,'radar','object_detected','low speed drone detected in sector',40,60,2,0,'LOW'), 
    (3,'satellite','crowd_activity','large gathering detected near border',0,0,2,0,'LOW'), 
    (1,'satellite','weapon_detection','two armed individuals spotted near checkpoint',0,0,3,1,'HIGH'), 
    (2,'radio','signal_anomaly','unknown encrypted radio transmission detected',92,0,3,0,'HIGH'), 
    (3,'radar','unknown_object','high speed aerial object approaching border',70,150,3,0,'HIGH'), 
    (4,'satellite','vehicle_detection','military style vehicle detected near forest',0,0,2,0,'MEDIUM'), 
    (5,'camera','weapon_detection','individual carrying assault rifle',0,0,3,1,'HIGH'), 
    (2,'radio','signal_anomaly','repeated radio signal bursts detected',75,0,2,0,'MEDIUM'), 
    (1,'radar','object_detected','slow moving drone detected',50,80,2,0,'LOW'), 
    (3,'satellite','crowd_activity','group gathering near restricted border area',0,0,2,0,'LOW'), 
    (4,'camera','weapon_detection','person holding pistol in restricted zone',0,0,3,1,'HIGH'), 
    (5,'radio','signal_anomaly','sudden radio silence followed by spike',88,0,2,0,'MEDIUM'), 
    (2,'radar','unknown_object','object moving rapidly across radar sector',65,140,3,0,'HIGH'), 
    (1,'satellite','vehicle_detection','unregistered vehicle moving near border',0,0,2,0,'MEDIUM'), 
    (3,'camera','weapon_detection','suspect carrying shotgun near building',0,0,3,1,'HIGH'), 
    (4,'radio','signal_anomaly','unexpected frequency modulation detected',80,0,2,0,'MEDIUM'), 
    (5,'radar','object_detected','unidentified drone hovering',45,70,2,0,'LOW'), 
    (2,'satellite','crowd_activity','large group detected near checkpoint',0,0,2,0,'LOW'), 
    (3,'satellite','weapon_detection','individual holding sniper rifle',0,0,3,1,'HIGH'), 
    (4,'radio','signal_anomaly','encrypted signal burst detected',95,0,3,0,'HIGH'), 
    (1,'radar','unknown_object','very fast object detected on radar',72,160,3,0,'HIGH'), 
    (5,'satellite','vehicle_detection','suspicious truck parked near border',0,0,2,0,'MEDIUM'), 
    (2,'camera','weapon_detection','person hiding weapon near fence',0,0,3,1,'HIGH'), 
    (3,'radio','signal_anomaly','irregular radio communication spike',82,0,2,0,'MEDIUM'), 
    (4,'radar','object_detected','small drone detected moving slowly',35,55,2,0,'LOW'), 
    (1,'satellite','crowd_activity','crowd detected near border checkpoint',0,0,2,0,'LOW') 
    ] 

    cursor.executemany(""" 
    INSERT INTO intelligence_reports 
    (sector_id, source_type, event_type, description, signal_strength, object_speed, location_risk, weapon_detected, risk_level) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) 
    """, data) 

    conn.commit() 
    print(f"Database created and {len(data)} records inserted successfully.") 
    conn.close()

if __name__ == "__main__":
    setup_intelligence_table()
