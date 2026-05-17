import urllib.request
import json

url = "http://localhost:5000/api/chat"
payload = {
    "message": "I've been feeling really low lately and don't know what to do.",
    "session_id": "test_session_123"
}
data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        print(f"Status Code: {response.getcode()}")
        print(f"Response: {response.read().decode('utf-8')}")
except Exception as e:
    print(f"Error: {e}")
