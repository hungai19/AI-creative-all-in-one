from api.modules.research.youtube_service import youtube_service
import json

video_id = "TDEIUg2icBs"
print(f"Testing transcript for {video_id}...")
transcript = youtube_service.get_transcript(video_id)

if transcript:
    print(f"SUCCESS! Transcript length: {len(transcript)} chars")
    print(f"Preview: {transcript[:200]}...")
else:
    print("FAILED! No transcript found.")
