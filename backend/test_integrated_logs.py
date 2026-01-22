from app.modules.research.youtube_service import youtube_service

def test_production_logic(video_id):
    print(f"--- Testing Integrated Logic for: {video_id} ---")
    res = youtube_service.get_transcript(video_id)
    if res:
        print(f"Captured: {len(res)} chars")
    else:
        print("Final result: None")

if __name__ == "__main__":
    import sys
    vid = sys.argv[1] if len(sys.argv) > 1 else "4YJUHyfrTIw"
    test_production_logic(vid)
