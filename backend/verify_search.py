import requests
import json

url = "http://127.0.0.1:8000/research/youtube/search"
payload = {"query": "Lịch sử Việt Nam", "max_results": 2}
headers = {"Content-Type": "application/json"}

print(f"Connecting to {url}...")
try:
    response = requests.post(url, json=payload, timeout=10)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Found {len(data)} results:")
        for i, item in enumerate(data):
            print(f"{i+1}. {item['title']} - {item['stats']}")
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Connection Failed: {e}")
