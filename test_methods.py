from youtube_transcript_api import YouTubeTranscriptApi

video_id = "TDEIUg2icBs"
try:
    print(f"Trying get_transcript for {video_id}...")
    transcript = YouTubeTranscriptApi.get_transcript(video_id)
    print("SUCCESS with get_transcript")
except Exception as e:
    print(f"FAILED get_transcript: {e}")

try:
    print(f"Trying list_transcripts for {video_id}...")
    transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
    print("SUCCESS with list_transcripts")
except Exception as e:
    print(f"FAILED list_transcripts: {e}")
