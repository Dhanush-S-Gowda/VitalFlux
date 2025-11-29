"""
City-wide Analytics and Regional Dashboard Backend
Aggregates data from multiple hospitals within a city
"""
from models import Hospital, Patient, Staff, Admission, EnvData, Alert, Medicine
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
import json

class CityAnalytics:
    """Analyzes health data across all hospitals in a city"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_city_hospitals(self, city_name: str):
        """Get all hospitals in a city"""
        return self.db.query(Hospital).filter(
            Hospital.city.ilike(f"%{city_name}%")
        ).all()
    
    def get_aggregated_stats(self, city_name: str):
        """Get city-wide aggregated statistics"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return {
                "city": city_name,
                "total_hospitals": 0,
                "total_patients": 0,
                "total_staff": 0,
                "total_beds": 0,
                "occupied_beds": 0,
                "occupancy_rate": 0,
                "active_alerts": 0,
                "health_score": 0
            }
        
        # Total patients
        total_patients = self.db.query(func.count(Patient.id)).filter(
            Patient.hospital_id.in_(hospital_ids)
        ).scalar() or 0
        
        # Total staff
        total_staff = self.db.query(func.count(Staff.id)).filter(
            Staff.hospital_id.in_(hospital_ids),
            Staff.is_active == True
        ).scalar() or 0
        
        # Bed occupancy
        total_admissions = self.db.query(func.count(Admission.id)).filter(
            Admission.hospital_id.in_(hospital_ids),
            Admission.discharge_time == None
        ).scalar() or 0
        
        # Calculate total bed capacity (sum of all department capacities)
        from models import Department
        total_beds = 0
        for hospital in hospitals:
            dept_capacity = self.db.query(func.sum(Department.max_capacity)).filter(
                Department.hospital_id == hospital.id
            ).scalar() or 0
            total_beds += dept_capacity
        
        occupancy_rate = (total_admissions / total_beds * 100) if total_beds > 0 else 0
        
        # Active alerts
        active_alerts = self.db.query(func.count(Alert.id)).filter(
            Alert.hospital_id.in_(hospital_ids),
            Alert.resolved == False
        ).scalar() or 0
        
        # Calculate health score (0-100)
        # Factors: occupancy rate (lower is better), alerts (fewer is better), staff ratio
        health_score = 100
        if occupancy_rate > 80:
            health_score -= (occupancy_rate - 80) * 2
        if active_alerts > 5:
            health_score -= (active_alerts - 5) * 3
        health_score = max(0, min(100, health_score))
        
        return {
            "city": city_name,
            "total_hospitals": len(hospitals),
            "total_patients": total_patients,
            "total_staff": total_staff,
            "total_beds": total_beds,
            "occupied_beds": total_admissions,
            "occupancy_rate": round(occupancy_rate, 1),
            "active_alerts": active_alerts,
            "health_score": round(health_score, 1),
            "hospitals": [{"id": h.id, "name": h.name} for h in hospitals]
        }
    
    def get_trending_diagnoses(self, city_name: str, days: int = 7):
        """Get trending diagnoses across city hospitals"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return []
        
        # Get recent admissions with diagnoses
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        admissions = self.db.query(
            Admission.diagnosis,
            func.count(Admission.id).label('count')
        ).filter(
            Admission.hospital_id.in_(hospital_ids),
            Admission.admit_time >= cutoff_date,
            Admission.diagnosis != None,
            Admission.diagnosis != "Under Evaluation"
        ).group_by(Admission.diagnosis).order_by(func.count(Admission.id).desc()).limit(10).all()
        
        return [
            {"diagnosis": adm.diagnosis, "count": adm.count}
            for adm in admissions
        ]
    
    def get_city_environmental_data(self, city_name: str):
        """Get average environmental data across city hospitals"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return None
        
        # Get latest env data from each hospital and average them
        avg_data = self.db.query(
            func.avg(EnvData.temperature).label('avg_temp'),
            func.avg(EnvData.humidity).label('avg_humidity'),
            func.avg(EnvData.aqi).label('avg_aqi'),
            func.avg(EnvData.pm25).label('avg_pm25'),
            func.avg(EnvData.pm10).label('avg_pm10')
        ).filter(
            EnvData.hospital_id.in_(hospital_ids),
            EnvData.timestamp >= datetime.utcnow() - timedelta(hours=24)
        ).first()
        
        if not avg_data or not avg_data.avg_temp:
            return None
        
        return {
            "temperature": round(avg_data.avg_temp, 1) if avg_data.avg_temp else None,
            "humidity": round(avg_data.avg_humidity, 1) if avg_data.avg_humidity else None,
            "aqi": round(avg_data.avg_aqi, 1) if avg_data.avg_aqi else None,
            "pm25": round(avg_data.avg_pm25, 1) if avg_data.avg_pm25 else None,
            "pm10": round(avg_data.avg_pm10, 1) if avg_data.avg_pm10 else None,
        }
    
    def get_city_alerts_summary(self, city_name: str):
        """Get categorized alerts across city"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return {"critical": 0, "warning": 0, "info": 0}
        
        alert_counts = self.db.query(
            Alert.severity,
            func.count(Alert.id).label('count')
        ).filter(
            Alert.hospital_id.in_(hospital_ids),
            Alert.resolved == False
        ).group_by(Alert.severity).all()
        
        return {
            "critical": next((a.count for a in alert_counts if a.severity == "Critical"), 0),
            "warning": next((a.count for a in alert_counts if a.severity == "Warning"), 0),
            "info": next((a.count for a in alert_counts if a.severity == "Info"), 0)
        }
    
    def get_medicine_shortages(self, city_name: str):
        """Get medicines below reorder level across city"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return []
        
        shortages = self.db.query(Medicine).filter(
            Medicine.hospital_id.in_(hospital_ids),
            Medicine.quantity < Medicine.reorder_level
        ).order_by(Medicine.quantity.asc()).limit(20).all()
        
        return [
            {
                "hospital_id": m.hospital_id,
                "medicine_name": m.name,
                "category": m.category,
                "quantity": m.quantity,
                "reorder_level": m.reorder_level,
                "shortage": m.reorder_level - m.quantity
            }
            for m in shortages
        ]
    
    def get_admission_trends(self, city_name: str, days: int = 30):
        """Get admission trends over time"""
        hospitals = self.get_city_hospitals(city_name)
        hospital_ids = [h.id for h in hospitals]
        
        if not hospital_ids:
            return []
        
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Group by date
        date_bucket = func.date(Admission.admit_time).label('date')
        daily_admissions = self.db.query(
            date_bucket,
            func.count(Admission.id).label('count')
        ).filter(
            Admission.hospital_id.in_(hospital_ids),
            Admission.admit_time >= cutoff_date
        ).group_by(date_bucket).order_by(date_bucket).all()
        
        return [
            {"date": str(adm.date), "admissions": adm.count}
            for adm in daily_admissions
        ]
