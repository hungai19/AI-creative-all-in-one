import os
from googleapiclient.discovery import build
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
print(f"Testing with key starts with: {api_key[:5]}...")

try:
    youtube = build("youtube", "v3", developerKey=api_key, static_discovery=False)
    request = youtube.search().list(q="test", part="snippet", maxResults=1)
    response = request.execute()
    print("Success!")
    print(response.get("items", [])[0]["snippet"]["title"])
except Exception as e:
    print(f"Error: {e}")
