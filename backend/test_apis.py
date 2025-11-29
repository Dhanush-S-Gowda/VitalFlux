"""
Comprehensive API Testing Script
Tests all backend endpoints to verify functionality
"""
import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:8000"
HOSPITAL_ID = 1

def print_test(test_name, status, data=None):
    """Print formatted test results"""
    symbol = "✓" if status else "✗"
    print(f"{symbol} {test_name}")
    if data:
        print(f"   Response: {json.dumps(data, indent=2)[:200]}...")
    print()

def test_endpoints():
    print("=" * 60)
    print("TESTING VITALFLUX BACKEND APIs")
    print("=" * 60)
    print()
    
    # Test 1: Root endpoint
    try:
        response = requests.get(f"{BASE_URL}/", timeout=5)
        print_test("GET / (Root)", response.status_code == 200, response.json())
    except Exception as e:
        print_test("GET / (Root)", False, {"error": str(e)})
    
    # Test 2: Get Hospital
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/", timeout=5)
        print_test(f"GET /hospitals/{HOSPITAL_ID}/", response.status_code == 200, response.json())
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/", False, {"error": str(e)})
    
    # Test 3: Get Departments
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/departments/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/departments/", 
                   response.status_code == 200, 
                   {"count": len(data), "departments": [d.get('name') for d in data]})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/departments/", False, {"error": str(e)})
    
    # Test 4: Get Patients
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/patients/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/patients/", 
                   response.status_code == 200,
                   {"count": len(data), "patients": [f"{p.get('first_name')} {p.get('last_name')}" for p in data]})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/patients/", False, {"error": str(e)})
    
    # Test 5: Get Staff
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/staff/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/staff/", 
                   response.status_code == 200,
                   {"count": len(data), "staff": [f"{s.get('first_name')} {s.get('last_name')} ({s.get('role')})" for s in data]})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/staff/", False, {"error": str(e)})
    
    # Test 6: Get Admissions
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/admissions/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/admissions/", 
                   response.status_code == 200,
                   {"count": len(data)})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/admissions/", False, {"error": str(e)})
    
    # Test 7: Get Medicines
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/medicines/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/medicines/", 
                   response.status_code == 200,
                   {"count": len(data), "sample": data[0].get('name') if data else None})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/medicines/", False, {"error": str(e)})
    
    # Test 8: Get Alerts
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/alerts/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/alerts/", 
                   response.status_code == 200,
                   {"count": len(data), "alerts": [a.get('alert_type') for a in data]})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/alerts/", False, {"error": str(e)})
    
    # Test 9: Get Environmental Data
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/env-data/", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/env-data/", 
                   response.status_code == 200,
                   {"count": len(data)})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/env-data/", False, {"error": str(e)})
    
    # Test 10: Weekly Admissions Analytics
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/analytics/weekly-admissions", timeout=5)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/weekly-admissions", 
                   response.status_code == 200,
                   {"data_points": len(data)})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/weekly-admissions", False, {"error": str(e)})
    
    # Test 11: Live Environmental Data
    try:
        response = requests.get(f"{BASE_URL}/env-data/live?lat=19.0760&lon=72.8777", timeout=5)
        print_test("GET /env-data/live", 
                   response.status_code == 200,
                   {"aqi": response.json().get('aqi'), "temperature": response.json().get('temperature')})
    except Exception as e:
        print_test("GET /env-data/live", False, {"error": str(e)})
    
    # Test 12: Surge Prediction
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/analytics/surge-prediction", timeout=10)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/surge-prediction", 
                   response.status_code == 200,
                   {"risk_level": data.get('risk_level'), "has_recommendations": 'recommendations' in data})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/surge-prediction", False, {"error": str(e)})
    
    # Test 13: Multi-Agent Analysis
    try:
        response = requests.get(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/analytics/multi-agent-analysis", timeout=10)
        data = response.json()
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/multi-agent-analysis", 
                   response.status_code == 200,
                   {"overall_risk": data.get('overall_risk'), "departments": list(data.get('department_insights', {}).keys())})
    except Exception as e:
        print_test(f"GET /hospitals/{HOSPITAL_ID}/analytics/multi-agent-analysis", False, {"error": str(e)})
    
    # Test 14: Create Patient (POST)
    try:
        new_patient = {
            "first_name": "Test",
            "last_name": "Patient",
            "dob": "1995-06-15",
            "gender": "Male",
            "phone": "555-0123",
            "email": "test.patient@example.com"
        }
        response = requests.post(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/patients/", json=new_patient)
        print_test(f"POST /hospitals/{HOSPITAL_ID}/patients/", 
                   response.status_code == 200,
                   {"patient_id": response.json().get('id')})
    except Exception as e:
        print_test(f"POST /hospitals/{HOSPITAL_ID}/patients/", False, {"error": str(e)})
    
    # Test 15: Create Staff (POST)
    try:
        new_staff = {
            "first_name": "Test",
            "last_name": "Doctor",
            "role": "Doctor",
            "department_id": 1,
            "is_active": True,
            "shift_start": "09:00",
            "shift_end": "17:00"
        }
        response = requests.post(f"{BASE_URL}/hospitals/{HOSPITAL_ID}/staff/", json=new_staff)
        print_test(f"POST /hospitals/{HOSPITAL_ID}/staff/", 
                   response.status_code == 200,
                   {"staff_id": response.json().get('id')})
    except Exception as e:
        print_test(f"POST /hospitals/{HOSPITAL_ID}/staff/", False, {"error": str(e)})
    
    # Test 16: Create Medicine (POST)
    try:
        new_medicine = {
            "hospital_id": HOSPITAL_ID,
            "name": "Test Medicine 500mg",
            "category": "Test Category",
            "manufacturer": "Test Pharma",
            "batch_number": "TEST-2024-001",
            "expiry_date": "2026-12-31",
            "quantity": 100,
            "unit": "tablets",
            "reorder_level": 50,
            "price_per_unit": 10.00
        }
        response = requests.post(f"{BASE_URL}/medicines/", json=new_medicine)
        print_test("POST /medicines/", 
                   response.status_code == 200,
                   {"medicine_id": response.json().get('id')})
    except Exception as e:
        print_test("POST /medicines/", False, {"error": str(e)})
    
    print("=" * 60)
    print("TESTING COMPLETE")
    print("=" * 60)

if __name__ == "__main__":
    try:
        test_endpoints()
    except Exception as e:
        print(f"Fatal error: {e}")
