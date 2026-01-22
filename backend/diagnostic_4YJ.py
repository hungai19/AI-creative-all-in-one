import yt_dlp
import requests
from youtube_transcript_api import YouTubeTranscriptApi

def deep_check(video_id):
    url = f"https://www.youtube.com/watch?v={video_id}"
    print(f"--- Deep Diagnostic for: {video_id} ---")
    
    # 1. Check with youtube-transcript-api
    print("\n[1] Testing YouTubeTranscriptApi...")
    try:
        t_list = YouTubeTranscriptApi.list_transcripts(video_id)
        for t in t_list:
            print(f"- Found: {t.language} ({t.language_code}) [Auto: {t.is_generated}]")
    except Exception as e:
        print(f"- Error: {e}")

    # 2. Check with yt-dlp
    print("\n[2] Testing yt-dlp...")
    ydl_opts = {'skip_download': True, 'quiet': True, 'writesubtitles': True, 'writeautomaticsub': True}
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            subs = info.get('subtitles', {})
            auto = info.get('automatic_captions', {})
            print(f"- Manual Subs Keys: {list(subs.keys())}")
            print(f"- Auto Subs Keys: {list(auto.keys())}")
            
            # Check for vi or en variants specifically in the keys
            vi_keys = [k for k in auto.keys() if 'vi' in k]
            en_keys = [k for k in auto.keys() if 'en' in k]
            print(f"- VI Related Keys: {vi_keys}")
            print(f"- EN Related Keys: {en_keys}")
    except Exception as e:
        print(f"- Error: {e}")

if __name__ == "__main__":
    deep_check("4YJUHyfrTIw")
