import requests
import random
import time
from datetime import datetime

BASE_URL = "http://127.0.0.1:8000/api"

def get_token():
    auth_res = requests.post(f"{BASE_URL}/token/", json={"username": "admin", "password": "adminpass"})
    return auth_res.json()['access']

def simulate_vitals(patient_id, token):
    headers = {"Authorization": f"Bearer {token}"}
    vitals = [
        ('blood-pressure', 120, 'mmHg'),
        ('heart-rate', 72, 'bpm'),
        ('temperature', 37.0, 'Cel'),
        ('weight', 75.0, 'kg'),
        ('height', 175, 'cm')
    ]
    
    print(f"Starting simulation for Patient {patient_id}...")
    while True:
        try:
            v_type, base_val, unit = random.choice(vitals)
            val = base_val + random.uniform(-5, 5)
            data = {
                "patient_id": patient_id,
                "observation_type": v_type,
                "value": round(val, 2),
                "unit": unit,
                "effective_date": datetime.now().isoformat()
            }
            res = requests.post(f"{BASE_URL}/observations/", json=data, headers=headers)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Sent {v_type}: {val:.2f} {unit} -> Status: {res.status_code}")
        except Exception as e:
            print(f"Error: {e}")
        time.sleep(5)

if __name__ == "__main__":
    # For simulation to work, we need at least one patient.
    # We'll try to find or create one in the active script or just take ID 1.
    token = get_token()
    # Assuming patient with ID 1 exists for this simulation demo
    simulate_vitals(1, token)
