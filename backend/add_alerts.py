"""Add sample alerts to existing database"""
import sys
sys.path.append('.')

from models import SessionLocal, Alert
from datetime import datetime, timedelta

def add_alerts():
    db = SessionLocal()
    
    try:
        # Delete existing alerts
        db.query(Alert).delete()
        db.commit()
        print("✓ Cleared existing alerts")
        
        # Create Sample Alerts
        alerts_data = [
            {
                "alert_type": "High AQI Warning",
                "severity": "Warning",
                "message": "Air Quality Index has reached unhealthy levels (AQI: 150). Expect increased respiratory admissions.",
                "created_at": datetime.utcnow() - timedelta(hours=2)
            },
            {
                "alert_type": "Bed Capacity Alert",
                "severity": "Critical",
                "message": "Emergency department capacity at 94%. Immediate action required to manage patient overflow.",
                "created_at": datetime.utcnow() - timedelta(hours=5)
            },
            {
                "alert_type": "Surge Prediction",
                "severity": "Warning",
                "message": "AI prediction indicates 25% increase in cardiology admissions over next 48 hours due to temperature spike.",
                "created_at": datetime.utcnow() - timedelta(hours=1)
            },
            {
                "alert_type": "Medicine Stock Alert",
                "severity": "Warning",
                "message": "3 medicines below reorder level. Immediate restocking recommended.",
                "created_at": datetime.utcnow() - timedelta(minutes=30)
            },
            {
                "alert_type": "Staff Shortage",
                "severity": "Info",
                "message": "Predicted staff shortage in Pediatrics for evening shift on Nov 30.",
                "created_at": datetime.utcnow() - timedelta(hours=3),
                "resolved": True,
                "resolved_at": datetime.utcnow() - timedelta(hours=1)
            }
        ]
        
        for alert_info in alerts_data:
            alert = Alert(
                hospital_id=1,
                alert_type=alert_info["alert_type"],
                severity=alert_info["severity"],
                message=alert_info["message"],
                created_at=alert_info["created_at"],
                resolved=alert_info.get("resolved", False),
                resolved_at=alert_info.get("resolved_at")
            )
            db.add(alert)
        
        db.commit()
        print(f"✓ Created {len(alerts_data)} sample alerts")
        print("\n✅ Alerts added successfully!")
        
    except Exception as e:
        print(f"❌ Error adding alerts: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    add_alerts()
