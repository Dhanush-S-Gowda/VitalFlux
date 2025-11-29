# schemas.py
from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime

class HospitalBase(BaseModel):
    name: str
    city: str
    area_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_opted_in: Optional[bool] = False

class HospitalCreate(HospitalBase):
    pass

class HospitalOut(HospitalBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class DepartmentBase(BaseModel):
    name: str
    max_capacity: Optional[int] = 0

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    id: int
    hospital_id: int

    class Config:
        from_attributes = True

class PatientBase(BaseModel):
    first_name: str
    last_name: str
    dob: date
    gender: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    diagnosed_disease: Optional[str] = None
    symptoms: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class PatientOut(PatientBase):
    id: int
    hospital_id: int

    class Config:
        from_attributes = True

class AdmissionBase(BaseModel):
    dept_id: int
    patient_id: int
    reason: Optional[str] = None
    diagnosis: Optional[str] = None
    admit_time: Optional[datetime] = None
    discharge_time: Optional[datetime] = None

class AdmissionCreate(AdmissionBase):
    pass

class AdmissionOut(AdmissionBase):
    id: int
    hospital_id: int

    class Config:
        from_attributes = True

class EnvDataBase(BaseModel):
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    aqi: Optional[float] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    no2: Optional[float] = None
    so2: Optional[float] = None
    co: Optional[float] = None
    o3: Optional[float] = None

class EnvDataCreate(EnvDataBase):
    pass

class EnvDataOut(EnvDataBase):
    id: int
    hospital_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

class AlertBase(BaseModel):
    alert_type: str
    severity: str
    message: str

class AlertCreate(AlertBase):
    pass

class AlertOut(AlertBase):
    id: int
    hospital_id: int
    created_at: datetime
    resolved: bool
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class StaffBase(BaseModel):
    first_name: str
    last_name: str
    role: str
    department_id: Optional[int] = None
    is_active: Optional[bool] = True
    shift_start: Optional[str] = None
    shift_end: Optional[str] = None

class StaffCreate(StaffBase):
    pass

class StaffOut(StaffBase):
    id: int
    hospital_id: int

    class Config:
        from_attributes = True

class MedicineBase(BaseModel):
    name: str
    category: str
    manufacturer: Optional[str] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[date] = None
    quantity: int = 0
    unit: str = "units"
    reorder_level: int = 50
    price_per_unit: Optional[float] = None

class MedicineCreate(MedicineBase):
    hospital_id: int

class MedicineOut(MedicineBase):
    id: int
    hospital_id: int
    last_restocked: Optional[datetime] = None

    class Config:
        from_attributes = True

class AIAnalysisBase(BaseModel):
    analysis_type: str
    overall_risk: Optional[str] = None
    analysis_data: str  # JSON string

class AIAnalysisCreate(AIAnalysisBase):
    hospital_id: int

class AIAnalysisOut(AIAnalysisBase):
    id: int
    hospital_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

