import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_fhir_api():
    # 1. Obtenir le token
    auth_res = requests.post(f"{BASE_URL}/token/", json={"username": "admin", "password": "adminpass"})
    if auth_res.status_code != 200:
        print("Auth failed")
        return
    token = auth_res.json()['access']
    headers = {"Authorization": f"Bearer {token}"}
    print("Auth Success")

    # 2. Créer un patient
    patient_data = {
        "resourceType": "Patient",
        "name": [{"family": "Dupont", "given": ["Jean"]}],
        "gender": "male",
        "birthDate": "1980-01-01"
    }
    p_res = requests.post(f"{BASE_URL}/patients/", json=patient_data, headers=headers)
    print(f"Create Patient: {p_res.status_code}")
    patient = p_res.json()
    p_id = patient['id']

    # 3. Créer une observation
    obs_data = {
        "patient_id": p_id,
        "observation_type": "temperature",
        "value": 38.5,
        "unit": "Cel",
        "effective_date": "2024-02-25T10:00:00Z"
    }
    o_res = requests.post(f"{BASE_URL}/observations/", json=obs_data, headers=headers)
    print(f"Create Observation: {o_res.status_code}")

    # 4. Vérifier le format FHIR
    get_res = requests.get(f"{BASE_URL}/patients/{p_id}/", headers=headers)
    print("FHIR Patient Representation:")
    print(json.dumps(get_res.json(), indent=2))

if __name__ == "__main__":
    test_fhir_api()
