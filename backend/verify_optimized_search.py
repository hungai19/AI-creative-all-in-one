import requests
import json

url = "http://127.0.0.1:8000/research/youtube/search"
payload = {
    "query": "Lịch sử Việt Nam", 
    "max_results": 2,
    "language": "vi",
    "time_period": "week"
}
headers = {"Content-Type": "application/json"}

print(f"Connecting to {url} with filters {payload}...")
try:
    response = requests.post(url, json=payload, timeout=15)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Backend returns {len(data)} results.")
        if data:
            first = data[0]
            print("Fields check:")
            for field in ["id", "title", "views", "likes", "engagement_rate", "duration", "tags"]:
                print(f"- {field}: {first.get(field)}")
    else:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Connection Failed: {e}")
