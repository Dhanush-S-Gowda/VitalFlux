# main.py
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from models import Base, engine, get_db, Hospital, Department, Patient, Admission, EnvData, Alert, Staff, Medicine, AIAnalysis
from schemas import (HospitalCreate, HospitalOut,
                     DepartmentCreate, DepartmentOut,
                     PatientCreate, PatientOut,
                     AdmissionCreate, AdmissionOut,
                     EnvDataCreate, EnvDataOut,
                     AlertOut, AlertCreate,
                     StaffCreate, StaffOut,
                     MedicineCreate, MedicineOut,
                     AIAnalysisCreate, AIAnalysisOut)
from services import fetch_environmental_data
from agents import SurgePredictionAgent, get_weekly_admissions
from multi_agent_system import MainOrchestratorAgent, get_department_admission_trends
from city_analytics import CityAnalytics
from page_insights import insight_coordinator, mark_insights_stale

app = FastAPI(title="HMS + Surge-Prediction Backend")

# Allow CORS (adjust origins as needed for your frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "HMS Backend is running"}

### Hospital endpoints ###
@app.post("/hospitals/", response_model=HospitalOut)
def create_hospital(h: HospitalCreate, db: Session = Depends(get_db)):
    db_h = Hospital(**h.dict())
    db.add(db_h)
    db.commit()
    db.refresh(db_h)
    return db_h

@app.get("/hospitals/{hq}/", response_model=HospitalOut)
def get_hospital(hq: int, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == hq).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return db_h

### Department endpoints ###
@app.post("/hospitals/{h_id}/departments/", response_model=DepartmentOut)
def create_department(h_id: int, d: DepartmentCreate, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    db_d = Department(**d.dict(), hospital_id=h_id)
    db.add(db_d)
    mark_insights_stale(db, h_id, ["departments", "master"], auto_commit=False)
    db.commit()
    db.refresh(db_d)
    return db_d

@app.get("/hospitals/{h_id}/departments/", response_model=List[DepartmentOut])
def list_departments(h_id: int, db: Session = Depends(get_db)):
    return db.query(Department).filter(Department.hospital_id == h_id).all()

### Patient & Admission endpoints ###
@app.post("/hospitals/{h_id}/patients/", response_model=PatientOut)
def create_patient(h_id: int, p: PatientCreate, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    dp = p.dict()
    dp["hospital_id"] = h_id
    db_p = Patient(**dp)
    db.add(db_p)
    mark_insights_stale(db, h_id, ["patients", "departments", "master", "city"], auto_commit=False)
    db.commit()
    db.refresh(db_p)
    return db_p

@app.post("/hospitals/{h_id}/admissions/", response_model=AdmissionOut)
def admit_patient(h_id: int, a: AdmissionCreate, db: Session = Depends(get_db)):
    # check hospital & department exist
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    db_d = db.query(Department).filter(Department.id == a.dept_id, Department.hospital_id == h_id).first()
    if not db_d:
        raise HTTPException(status_code=404, detail="Department not found")
    db_p = db.query(Patient).filter(Patient.id == a.patient_id, Patient.hospital_id == h_id).first()
    if not db_p:
        raise HTTPException(status_code=404, detail="Patient not found")
    db_a = Admission(**a.dict(), hospital_id=h_id)
    db.add(db_a)
    mark_insights_stale(db, h_id, ["departments", "patients", "master", "city"], auto_commit=False)
    db.commit()
    db.refresh(db_a)
    return db_a

### Environmental data endpoints ###
@app.post("/hospitals/{h_id}/env-data/", response_model=EnvDataOut)
def add_env_data(h_id: int, e: EnvDataCreate, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    db_e = EnvData(**e.dict(), hospital_id=h_id)
    db.add(db_e)
    mark_insights_stale(db, h_id, ["environmental", "city", "master"], auto_commit=False)
    db.commit()
    db.refresh(db_e)
    return db_e

@app.get("/hospitals/{h_id}/env-data/", response_model=List[EnvDataOut])
def get_env_data(h_id: int, db: Session = Depends(get_db)):
    return db.query(EnvData).filter(EnvData.hospital_id == h_id).all()

@app.post("/hospitals/{h_id}/env-data/fetch", response_model=EnvDataOut)
def fetch_and_store_env_data(h_id: int, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    if not db_h.latitude or not db_h.longitude:
        raise HTTPException(status_code=400, detail="Hospital location (latitude/longitude) not set")

    data = fetch_environmental_data(db_h.latitude, db_h.longitude)
    if not data:
        raise HTTPException(status_code=502, detail="Failed to fetch environmental data from external API")

    # Create EnvData object
    env_data = EnvData(
        hospital_id=h_id,
        temperature=data.get("temperature"),
        humidity=data.get("humidity"),
        aqi=data.get("aqi"),
        pm25=data.get("pm25"),
        pm10=data.get("pm10"),
        no2=data.get("no2"),
        so2=data.get("so2"),
        co=data.get("co"),
        o3=data.get("o3")
    )
    db.add(env_data)
    mark_insights_stale(db, h_id, ["environmental", "city", "master"], auto_commit=False)
    db.commit()
    db.refresh(env_data)

    # Simple Alert Logic
    if env_data.aqi and env_data.aqi > 150:
        alert = Alert(
            hospital_id=h_id,
            alert_type="PollutionAlert",
            severity="Warning",
            message=f"High AQI detected: {env_data.aqi}"
        )
        db.add(alert)
        mark_insights_stale(db, h_id, ["city", "master"], auto_commit=False)
        db.commit()
    
    if env_data.pm25 and env_data.pm25 > 35:
        alert = Alert(
            hospital_id=h_id,
            alert_type="PollutionAlert",
            severity="Warning",
            message=f"High PM2.5 detected: {env_data.pm25}"
        )
        db.add(alert)
        mark_insights_stale(db, h_id, ["city", "master"], auto_commit=False)
        db.commit()

    return env_data

@app.get("/env-data/live")
def get_live_env_data(lat: float, lon: float):
    data = fetch_environmental_data(lat, lon)
    if not data:
        raise HTTPException(status_code=502, detail="Failed to fetch environmental data")
    return data

### Alerts endpoints ###
@app.get("/hospitals/{h_id}/alerts/", response_model=List[AlertOut])
def list_alerts(h_id: int, db: Session = Depends(get_db)):
    return db.query(Alert).filter(Alert.hospital_id == h_id).all()

@app.post("/hospitals/{h_id}/alerts/", response_model=AlertOut)
def create_alert(h_id: int, a: AlertCreate, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    db_a = Alert(**a.dict(), hospital_id=h_id)
    db.add(db_a)
    mark_insights_stale(db, h_id, ["city", "master"], auto_commit=False)
    db.commit()
    db.refresh(db_a)
    return db_a

### Staff endpoints ###
@app.post("/hospitals/{h_id}/staff/", response_model=StaffOut)
def create_staff(h_id: int, s: StaffCreate, db: Session = Depends(get_db)):
    db_h = db.query(Hospital).filter(Hospital.id == h_id).first()
    if not db_h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    db_s = Staff(**s.dict(), hospital_id=h_id)
    db.add(db_s)
    mark_insights_stale(db, h_id, ["staff", "master"], auto_commit=False)
    db.commit()
    db.refresh(db_s)
    return db_s

@app.get("/hospitals/{h_id}/staff/", response_model=List[StaffOut])
def list_staff(h_id: int, db: Session = Depends(get_db)):
    return db.query(Staff).filter(Staff.hospital_id == h_id).all()

@app.get("/hospitals/{h_id}/patients/", response_model=List[PatientOut])
def list_patients(h_id: int, db: Session = Depends(get_db)):
    return db.query(Patient).filter(Patient.hospital_id == h_id).all()

@app.get("/hospitals/{h_id}/admissions/", response_model=List[AdmissionOut])
def list_admissions(h_id: int, db: Session = Depends(get_db)):
    return db.query(Admission).filter(Admission.hospital_id == h_id).all()

### Analytics & Agent endpoints ###
@app.get("/hospitals/{h_id}/analytics/surge-prediction")
def predict_surge(h_id: int, db: Session = Depends(get_db)):
    # 1. Get latest Env Data
    env_data_obj = db.query(EnvData).filter(EnvData.hospital_id == h_id).order_by(EnvData.timestamp.desc()).first()
    env_data = {
        "aqi": env_data_obj.aqi if env_data_obj else 0,
        "temperature": env_data_obj.temperature if env_data_obj else 20
    }
    
    # 2. Get Admission Trends
    # For now, using the mock helper, but passing DB session if we wanted to make it real
    admission_trend = get_weekly_admissions(db, h_id)

    # 3. Run Agent
    import json
    agent = SurgePredictionAgent(db)
    prediction = agent.analyze_surge_risk(h_id, env_data, admission_trend)
    
    # 4. Store surge prediction analysis
    ai_analysis = AIAnalysis(
        hospital_id=h_id,
        analysis_type="surge_prediction",
        overall_risk=prediction.get("risk_level", "Unknown"),
        analysis_data=json.dumps(prediction)
    )
    db.add(ai_analysis)
    db.commit()
    
    return prediction

@app.get("/hospitals/{h_id}/analytics/weekly-admissions")
def get_weekly_admissions_endpoint(h_id: int, db: Session = Depends(get_db)):
    # In a real app, aggregate Admission table by week
    return get_weekly_admissions(db, h_id)

@app.get("/hospitals/{h_id}/analytics/multi-agent-analysis")
def multi_agent_analysis(h_id: int, db: Session = Depends(get_db)):
    """
    Main endpoint for Multi-Agent System analysis.
    This coordinates all department agents and returns comprehensive insights.
    """
    import json
    
    # 1. Get latest Env Data
    env_data_obj = db.query(EnvData).filter(EnvData.hospital_id == h_id).order_by(EnvData.timestamp.desc()).first()
    env_data = {
        "aqi": env_data_obj.aqi if env_data_obj else 50,
        "temperature": env_data_obj.temperature if env_data_obj else 22,
        "pm25": env_data_obj.pm25 if env_data_obj else 15,
        "humidity": env_data_obj.humidity if env_data_obj else 45
    }
    
    # 2. Get Department Admission Trends
    admission_trends = get_department_admission_trends(db, h_id)

    # 3. Run Multi-Agent Orchestration
    orchestrator = MainOrchestratorAgent(db)
    analysis = orchestrator.coordinate_analysis(h_id, env_data, admission_trends)
    
    # 4. Store AI Analysis in database
    ai_analysis = AIAnalysis(
        hospital_id=h_id,
        analysis_type="multi_agent",
        overall_risk=analysis.get("overall_risk", "Unknown"),
        analysis_data=json.dumps(analysis)
    )
    db.add(ai_analysis)
    
    # 5. Create alerts based on agent recommendations
    if analysis.get("alerts_to_create"):
        for alert_data in analysis["alerts_to_create"]:
            alert = Alert(
                hospital_id=h_id,
                alert_type=alert_data["alert_type"],
                severity=alert_data["severity"],
                message=alert_data["message"]
            )
            db.add(alert)
    
    db.commit()
    
    return analysis

@app.put("/hospitals/{h_id}/alerts/{alert_id}/resolve")
def resolve_alert(h_id: int, alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id, Alert.hospital_id == h_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    from datetime import datetime
    alert.resolved = True
    alert.resolved_at = datetime.utcnow()
    mark_insights_stale(db, h_id, ["city", "master"], auto_commit=False)
    db.commit()
    return {"message": "Alert resolved"}

### Medicine/Inventory endpoints ###
@app.post("/medicines/", response_model=MedicineOut)
def create_medicine(m: MedicineCreate, db: Session = Depends(get_db)):
    db_m = Medicine(**m.dict())
    db.add(db_m)
    mark_insights_stale(db, db_m.hospital_id, ["inventory", "master"], auto_commit=False)
    db.commit()
    db.refresh(db_m)
    return db_m

@app.get("/medicines/", response_model=List[MedicineOut])
def list_medicines(db: Session = Depends(get_db)):
    return db.query(Medicine).all()

@app.get("/hospitals/{h_id}/medicines/", response_model=List[MedicineOut])
def list_hospital_medicines(h_id: int, db: Session = Depends(get_db)):
    return db.query(Medicine).filter(Medicine.hospital_id == h_id).all()

@app.get("/medicines/{med_id}", response_model=MedicineOut)
def get_medicine(med_id: int, db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == med_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    return med

@app.put("/medicines/{med_id}", response_model=MedicineOut)
def update_medicine(med_id: int, quantity: int, db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == med_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    
    from datetime import datetime
    med.quantity = quantity
    med.last_restocked = datetime.utcnow()
    mark_insights_stale(db, med.hospital_id, ["inventory", "master"], auto_commit=False)
    db.commit()
    db.refresh(med)
    return med

@app.delete("/medicines/{med_id}")
def delete_medicine(med_id: int, db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == med_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    hospital_id = med.hospital_id
    db.delete(med)
    mark_insights_stale(db, hospital_id, ["inventory", "master"], auto_commit=False)
    db.commit()
    return {"message": "Medicine deleted"}

# === AI Analysis Endpoints ===
@app.post("/ai-analysis/", response_model=AIAnalysisOut)
def create_ai_analysis(analysis: AIAnalysisCreate, db: Session = Depends(get_db)):
    """Store AI analysis results"""
    db_analysis = AIAnalysis(**analysis.dict())
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis

@app.get("/hospitals/{h_id}/ai-analysis/", response_model=List[AIAnalysisOut])
def get_hospital_analyses(h_id: int, limit: int = 10, db: Session = Depends(get_db)):
    """Get recent AI analyses for a hospital"""
    return db.query(AIAnalysis).filter(
        AIAnalysis.hospital_id == h_id
    ).order_by(AIAnalysis.timestamp.desc()).limit(limit).all()

@app.get("/ai-analysis/{analysis_id}", response_model=AIAnalysisOut)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """Get specific AI analysis by ID"""
    analysis = db.query(AIAnalysis).filter(AIAnalysis.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis

# === City-Wide Regional Analytics Endpoints ===
@app.get("/cities/{city_name}/hospitals/")
def list_city_hospitals(city_name: str, db: Session = Depends(get_db)):
    """Get all hospitals in a city"""
    analytics = CityAnalytics(db)
    hospitals = analytics.get_city_hospitals(city_name)
    return [
        {
            "id": h.id,
            "name": h.name,
            "city": h.city,
            "latitude": h.latitude,
            "longitude": h.longitude
        }
        for h in hospitals
    ]

@app.get("/cities/{city_name}/analytics/aggregated")
def get_city_aggregated_stats(city_name: str, db: Session = Depends(get_db)):
    """Get city-wide aggregated statistics"""
    analytics = CityAnalytics(db)
    return analytics.get_aggregated_stats(city_name)

@app.get("/cities/{city_name}/analytics/trending-diagnoses")
def get_city_trending_diagnoses(city_name: str, days: int = 7, db: Session = Depends(get_db)):
    """Get trending diagnoses across city hospitals"""
    analytics = CityAnalytics(db)
    return analytics.get_trending_diagnoses(city_name, days)

@app.get("/cities/{city_name}/analytics/environmental")
def get_city_environmental(city_name: str, db: Session = Depends(get_db)):
    """Get city-wide environmental data"""
    analytics = CityAnalytics(db)
    return analytics.get_city_environmental_data(city_name)

@app.get("/cities/{city_name}/analytics/alerts-summary")
def get_city_alerts_summary(city_name: str, db: Session = Depends(get_db)):
    """Get categorized alerts summary for city"""
    analytics = CityAnalytics(db)
    return analytics.get_city_alerts_summary(city_name)

@app.get("/cities/{city_name}/analytics/medicine-shortages")
def get_city_medicine_shortages(city_name: str, db: Session = Depends(get_db)):
    """Get medicine shortages across city hospitals"""
    analytics = CityAnalytics(db)
    return analytics.get_medicine_shortages(city_name)

@app.get("/cities/{city_name}/analytics/admission-trends")
def get_city_admission_trends(city_name: str, days: int = 30, db: Session = Depends(get_db)):
    """Get admission trends over time for city"""
    analytics = CityAnalytics(db)
    return analytics.get_admission_trends(city_name, days)

# === Operational Insight Agents ===
@app.get("/hospitals/{h_id}/insights/departments")
def get_department_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.departments_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/patients")
def get_patient_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.patients_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/staff")
def get_staff_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.staff_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/inventory")
def get_inventory_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.inventory_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/environmental")
def get_environmental_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.environmental_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/city-dashboard")
def get_city_dashboard_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.city_dashboard_insight(db, h_id)


@app.get("/hospitals/{h_id}/insights/ai-analytics")
def get_master_insight(h_id: int, db: Session = Depends(get_db)):
    return insight_coordinator.master_insight(db, h_id)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

