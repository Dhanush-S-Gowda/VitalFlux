# models.py
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Float, Boolean, Text
from sqlalchemy.orm import relationship, sessionmaker, declarative_base
from sqlalchemy import create_engine
from datetime import datetime

DATABASE_URL = "sqlite:///./hms.db"  # for quick start; you can switch to Postgres

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Hospital(Base):
    __tablename__ = "hospitals"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    city = Column(String)
    area_code = Column(String, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    is_opted_in = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    departments = relationship("Department", back_populates="hospital")
    patients = relationship("Patient", back_populates="hospital")
    admissions = relationship("Admission", back_populates="hospital")
    env_data = relationship("EnvData", back_populates="hospital")
    alerts = relationship("Alert", back_populates="hospital")

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    name = Column(String)
    max_capacity = Column(Integer, default=0)

    hospital = relationship("Hospital", back_populates="departments")

class Patient(Base):
    __tablename__ = "patients"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    first_name = Column(String)
    last_name = Column(String)
    dob = Column(Date)
    gender = Column(String)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True)
    zip_code = Column(String, nullable=True)
    emergency_contact_name = Column(String, nullable=True)
    emergency_contact_phone = Column(String, nullable=True)
    diagnosed_disease = Column(String, nullable=True)
    symptoms = Column(Text, nullable=True)

    hospital = relationship("Hospital", back_populates="patients")
    admissions = relationship("Admission", back_populates="patient")

class Admission(Base):
    __tablename__ = "admissions"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    dept_id = Column(Integer, ForeignKey("departments.id"))
    patient_id = Column(Integer, ForeignKey("patients.id"))
    admit_time = Column(DateTime, default=datetime.utcnow)
    discharge_time = Column(DateTime, nullable=True)
    diagnosis = Column(String, nullable=True)
    reason = Column(String, nullable=True)

    hospital = relationship("Hospital", back_populates="admissions")
    patient = relationship("Patient", back_populates="admissions")

class EnvData(Base):
    __tablename__ = "env_data"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    aqi = Column(Float, nullable=True)
    pm25 = Column(Float, nullable=True)
    pm10 = Column(Float, nullable=True)
    no2 = Column(Float, nullable=True)
    so2 = Column(Float, nullable=True)
    co = Column(Float, nullable=True)
    o3 = Column(Float, nullable=True)

    hospital = relationship("Hospital", back_populates="env_data")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    alert_type = Column(String)  # e.g. "SurgeRisk", "PollutionAlert"
    severity = Column(String)  # e.g. "Critical", "Warning", "Info"
    message = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime, nullable=True)

    hospital = relationship("Hospital", back_populates="alerts")

class Staff(Base):
    __tablename__ = "staff"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    first_name = Column(String)
    last_name = Column(String)
    role = Column(String)  # Doctor, Nurse, Admin, Housekeeping
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    shift_start = Column(String, nullable=True) # e.g. "08:00"
    shift_end = Column(String, nullable=True)   # e.g. "16:00"

    hospital = relationship("Hospital", back_populates="staff")
    department = relationship("Department")

Hospital.staff = relationship("Staff", back_populates="hospital")

class AIAnalysis(Base):
    __tablename__ = "ai_analysis"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    analysis_type = Column(String)  # "surge_prediction" or "multi_agent"
    timestamp = Column(DateTime, default=datetime.utcnow)
    overall_risk = Column(String, nullable=True)
    analysis_data = Column(String)  # JSON string of full analysis
    
    hospital = relationship("Hospital", back_populates="ai_analyses")

Hospital.ai_analyses = relationship("AIAnalysis", back_populates="hospital")

class Medicine(Base):
    __tablename__ = "medicines"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    name = Column(String)
    category = Column(String)  # Antibiotic, Painkiller, Vaccine, etc.
    manufacturer = Column(String, nullable=True)
    batch_number = Column(String, nullable=True)
    expiry_date = Column(Date, nullable=True)
    quantity = Column(Integer, default=0)
    unit = Column(String, default="units")  # units, mg, ml, tablets
    reorder_level = Column(Integer, default=50)
    price_per_unit = Column(Float, nullable=True)
    last_restocked = Column(DateTime, nullable=True)
    
    hospital = relationship("Hospital", back_populates="medicines")

Hospital.medicines = relationship("Medicine", back_populates="hospital")


class InsightCache(Base):
    __tablename__ = "insight_cache"
    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    insight_key = Column(String, index=True)
    payload = Column(Text)
    is_stale = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="insight_cache")


Hospital.insight_cache = relationship("InsightCache", back_populates="hospital")

