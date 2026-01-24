from api.modules.research.youtube_service import youtube_service
import json

video_id = "O8QpEviQnXs"
print(f"Testing transcript for Vietnamese video {video_id}...")
transcript = youtube_service.get_transcript(video_id)

if transcript:
    print(f"SUCCESS! Transcript length: {len(transcript)} chars")
    print(f"Preview: {transcript[:200]}...")
else:
    print("FAILED! No transcript found.")
