import requests
import json

url = "http://127.0.0.1:8000/research/youtube/search"
payload = {
    "query": "AI tạo video chân thực (Sora)",
    "max_results": 12,
    "language": None,
    "time_period": "week"
}

print(f"Connecting to {url} with query '{payload['query']}'...")
try:
    response = requests.post(url, json=payload, timeout=30)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Found {len(data)} results.")
        if len(data) > 0:
            print(f"First title: {data[0].get('title')}")
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Connection Failed: {e}")
