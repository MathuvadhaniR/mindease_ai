import requests
import json

url = "http://localhost:5000/api/chat"
payload = {
    "message": "I've been feeling really low lately and don't know what to do.",
    "session_id": "test_session_123"
}
headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
