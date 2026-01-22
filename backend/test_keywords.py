import requests
import json

url = "http://127.0.0.1:8000/research/youtube/keywords"
payload = {"niche": "Lịch sử Việt Nam"}

print(f"Connecting to {url} with niche '{payload['niche']}'...")
try:
    response = requests.post(url, json=payload, timeout=20)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"AI suggested {len(data)} keywords:")
        for i, kw in enumerate(data):
            print(f"{i+1}. {kw}")
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Connection Failed: {e}")
