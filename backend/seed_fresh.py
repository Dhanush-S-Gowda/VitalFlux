"""
Fresh database seeding - deletes and recreates everything
"""
import sys
import os
import random
sys.path.append('.')

# Delete existing database
db_path = "hms.db"
if os.path.exists(db_path):
    os.remove(db_path)
    print(f"✓ Deleted existing database: {db_path}")

from models import SessionLocal, Base, engine, Hospital, Department, Staff, Patient, Admission, EnvData, Medicine, Alert
from datetime import datetime, timedelta

ADDITIONAL_HOSPITALS = [
    {"name": "Mumbai North Medical Center", "area_code": "400002", "latitude": 19.218, "longitude": 72.845},
    {"name": "SoBo Care Institute", "area_code": "400021", "latitude": 18.925, "longitude": 72.833},
    {"name": "Eastern Express Hospital", "area_code": "400089", "latitude": 19.054, "longitude": 72.925},
    {"name": "Harbor View Medical", "area_code": "400037", "latitude": 19.018, "longitude": 72.867},
    {"name": "Powai Advanced Care", "area_code": "400076", "latitude": 19.119, "longitude": 72.905},
    {"name": "Navi Mumbai Wellbeing Center", "area_code": "400706", "latitude": 19.033, "longitude": 73.029},
    {"name": "Western Line General", "area_code": "400058", "latitude": 19.112, "longitude": 72.842},
    {"name": "Borivali Community Hospital", "area_code": "400066", "latitude": 19.241, "longitude": 72.858},
    {"name": "Thane Integrated Health", "area_code": "400601", "latitude": 19.209, "longitude": 72.972},
    {"name": "Bandra Smart Health Hub", "area_code": "400050", "latitude": 19.058, "longitude": 72.836},
    {"name": "Andheri Neuro Care", "area_code": "400053", "latitude": 19.129, "longitude": 72.836},
]

DEPARTMENT_PROFILES = [
    {"name": "Emergency", "capacity": (35, 60)},
    {"name": "Cardiology", "capacity": (40, 70)},
    {"name": "Pulmonology", "capacity": (30, 55)},
    {"name": "Pediatrics", "capacity": (35, 65)},
    {"name": "General Medicine", "capacity": (60, 110)},
    {"name": "Orthopedics", "capacity": (30, 50)},
    {"name": "Oncology", "capacity": (20, 45)},
]

STAFF_ROLES = ["Doctor", "Nurse", "Admin", "Housekeeping"]
ROLE_DISTRIBUTION = {
    "Doctor": (10, 16),
    "Nurse": (18, 30),
    "Admin": (6, 10),
    "Housekeeping": (8, 14),
}
FIRST_NAMES = ["Arjun", "Priya", "Rohan", "Asha", "Kabir", "Meera", "Vikram", "Neha", "Dev", "Anika"]
LAST_NAMES = ["Patel", "Iyer", "Sharma", "Khan", "Kulkarni", "Nair", "Chawla", "Kapoor", "Singh", "Deshmukh"]
MEDICINE_BANK = [
    {"name": "Levosalbutamol Inhaler", "category": "Respiratory", "unit": "units"},
    {"name": "Clopidogrel 75mg", "category": "Cardiac", "unit": "tablets"},
    {"name": "ORS Sachet", "category": "General", "unit": "sachets"},
    {"name": "Ceftriaxone 1g", "category": "Antibiotic", "unit": "vials"},
    {"name": "Insulin 100IU", "category": "Diabetes", "unit": "pens"},
]
ALERT_BANK = [
    ("High Fever Cluster", "Warning", "Rise in fever cases reported from nearby wards."),
    ("Oxygen Stock Alert", "Critical", "Central oxygen bank dipping below 30%."),
    ("Power Backup Test", "Info", "Monthly generator diagnostics scheduled."),
    ("ER Queue Surge", "Critical", "Emergency wait times exceeded 35 minutes across triage bays."),
    ("Heatwave Advisory", "Warning", "City IMD bulletin indicates severe heat through the weekend."),
]

DIAGNOSIS_BANK = [
    {"name": "Seasonal Dengue", "symptoms": "High fever, joint pain, retro-orbital pain"},
    {"name": "H3N2 Influenza", "symptoms": "Cough, chills, sore throat, fatigue"},
    {"name": "Heat Exhaustion", "symptoms": "Profuse sweating, dizziness, nausea"},
    {"name": "Asthma Exacerbation", "symptoms": "Chest tightness, wheezing, labored breathing"},
    {"name": "Cardiac Arrhythmia", "symptoms": "Palpitations, shortness of breath, lightheadedness"},
]


def _random_name() -> str:
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"


def _random_capacity(bounds):
    low, high = bounds
    return random.randint(low, high)


def populate_dummy_hospital(db, template: dict):
    hospital = Hospital(
        name=template["name"],
        city="Mumbai",
        area_code=template["area_code"],
        latitude=template["latitude"],
        longitude=template["longitude"],
        is_opted_in=True,
    )
    db.add(hospital)
    db.commit()
    db.refresh(hospital)

    departments = []
    for profile in random.sample(DEPARTMENT_PROFILES, k=5):
        dept = Department(
            hospital_id=hospital.id,
            name=profile["name"],
            max_capacity=_random_capacity(profile["capacity"]),
        )
        db.add(dept)
        departments.append(dept)
    db.commit()
    for dept in departments:
        db.refresh(dept)

    staff_created = 0
    for role in STAFF_ROLES:
        low, high = ROLE_DISTRIBUTION[role]
        for _ in range(random.randint(low, high)):
            first_name, last_name = _random_name().split()
            membership = random.choice(departments) if departments and role != "Housekeeping" else None
            staff = Staff(
                hospital_id=hospital.id,
                first_name=first_name,
                last_name=last_name,
                role=role,
                department_id=getattr(membership, "id", None),
                is_active=random.choice([True, True, False]),
                shift_start=random.choice(["06:00", "08:00", "14:00"]),
                shift_end=random.choice(["14:00", "16:00", "22:00"]),
            )
            db.add(staff)
            staff_created += 1
    db.commit()

    patients = []
    patient_target = random.randint(18, 30)
    for _ in range(patient_target):
        fname, lname = _random_name().split()
        profile = random.choice(DIAGNOSIS_BANK)
        gender = random.choice(["Male", "Female", "Other"])
        patient = Patient(
            hospital_id=hospital.id,
            first_name=fname,
            last_name=lname,
            dob=datetime.utcnow().date() - timedelta(days=365 * random.randint(15, 75)),
            gender=gender,
            phone=f"+91 98{random.randint(1000000, 9999999)}",
            email=f"{fname.lower()}.{lname.lower()}@mumbaihealth.in",
            address=f"{random.randint(101, 899)} {random.choice(['Linking Rd', 'LBS Marg', 'SV Road', 'Palm Beach Rd'])}",
            city="Mumbai",
            state="Maharashtra",
            zip_code=template["area_code"],
            emergency_contact_name=random.choice(FIRST_NAMES) + " " + random.choice(LAST_NAMES),
            emergency_contact_phone=f"+91 99{random.randint(1000000, 9999999)}",
            diagnosed_disease=profile["name"],
            symptoms=profile["symptoms"],
        )
        db.add(patient)
        patients.append(patient)
    db.commit()
    for patient in patients:
        db.refresh(patient)

    active_patients = random.sample(patients, k=min(len(patients), random.randint(5, 12)))
    for patient in active_patients:
        dept = random.choice(departments)
        admission = Admission(
            hospital_id=hospital.id,
            dept_id=dept.id,
            patient_id=patient.id,
            admit_time=datetime.utcnow() - timedelta(days=random.randint(0, 10)),
            reason=random.choice([
                "Respiratory distress",
                "Cardiac monitoring",
                "Post-operative observation",
                "Pediatric care",
            ]),
            diagnosis=patient.diagnosed_disease,
        )
        db.add(admission)
    db.commit()

    for med in random.sample(MEDICINE_BANK, k=4):
        medicine = Medicine(
            hospital_id=hospital.id,
            name=med["name"],
            category=med["category"],
            manufacturer=random.choice(["MediLife", "CareWell Pharma", "InfiMeds"]),
            batch_number=f"{med['name'][:3].upper()}-{random.randint(100,999)}",
            expiry_date=datetime.utcnow().date() + timedelta(days=random.randint(150, 720)),
            quantity=random.randint(120, 600),
            unit=med["unit"],
            reorder_level=random.randint(80, 200),
            price_per_unit=round(random.uniform(3.0, 18.0), 2),
            last_restocked=datetime.utcnow(),
        )
        db.add(medicine)
    db.commit()

    env_data = EnvData(
        hospital_id=hospital.id,
        timestamp=datetime.utcnow(),
        temperature=round(random.uniform(24.0, 34.0), 1),
        humidity=round(random.uniform(38, 78), 1),
        aqi=random.randint(80, 210),
        pm25=random.uniform(22, 95),
        pm10=random.uniform(35, 150),
        no2=random.uniform(10, 35),
        so2=random.uniform(4, 18),
        co=random.uniform(0.3, 0.9),
        o3=random.uniform(20, 55),
    )
    db.add(env_data)
    db.commit()

    for alert_type, severity, message in random.sample(ALERT_BANK, k=3):
        alert = Alert(
            hospital_id=hospital.id,
            alert_type=alert_type,
            severity=severity,
            message=message,
            created_at=datetime.utcnow() - timedelta(hours=random.randint(1, 36)),
            resolved=random.choice([False, False, True]),
        )
        db.add(alert)
    db.commit()

    print(f"   • Seeded {hospital.name} (ID: {hospital.id}) — {len(departments)} departments, {staff_created} staff, {len(patients)} patients")

def seed_fresh():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("✓ Created fresh database tables")

    db = SessionLocal()

    try:
        print("\n➕ Generating Mumbai hospital network...\n")
        for template in ADDITIONAL_HOSPITALS:
            populate_dummy_hospital(db, template)

        hospital_count = db.query(Hospital).count()
        patient_count = db.query(Patient).count()
        staff_count = db.query(Staff).count()
        alert_count = db.query(Alert).count()

        print("\n✅ Database seeded successfully!")
        print(f"   Hospitals: {hospital_count}")
        print(f"   Patients: {patient_count}")
        print(f"   Staff: {staff_count}")
        print(f"   Alerts: {alert_count}")
        print("   Run the backend via: uvicorn main:app --reload")

    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_fresh()
