from app.modules.research.youtube_service import youtube_service
import sys

def verify_integrated_transcript(video_id):
    print(f"Testing integrated transcript service for: {video_id}")
    content = youtube_service.get_transcript(video_id)
    if content:
        print(f"Success! Captured {len(content)} characters.")
        print(f"Snippet: {content[:200]}...")
    else:
        print("Final attempt: Transcript still missing.")

if __name__ == "__main__":
    # Test a video that has transcripts
    vid = sys.argv[1] if len(sys.argv) > 1 else "dQw4w9WgXcQ"
    verify_integrated_transcript(vid)
