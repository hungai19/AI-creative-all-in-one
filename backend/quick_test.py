from app.modules.research.youtube_service import youtube_service
import sys

def test(vid):
    print(f"Testing {vid}...")
    t = youtube_service.get_transcript(vid)
    if t:
        print(f"SUCCESS: {len(t)} chars captured.")
        print(f"Snippet: {t[:100]}...")
    else:
        print("FAILED: No transcript retrieved.")

if __name__ == "__main__":
    test(sys.argv[1] if len(sys.argv) > 1 else "dQw4w9WgXcQ")
