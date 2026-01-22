import yt_dlp
import sys
import requests

def verify_ytdlp(video_id):
    url = f"https://www.youtube.com/watch?v={video_id}"
    print(f"Testing yt-dlp on: {url}")
    
    ydl_opts = {
        'skip_download': True,
        'writesubtitles': True,
        'writeautomaticsub': True,
        'subtitleslangs': ['vi', 'en', 'all'],
        'quiet': False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            subtitles = info.get('subtitles')
            auto_subs = info.get('automatic_captions')
            
            print("\nManual Subtitles:", list(subtitles.keys()) if subtitles else "None")
            print("Auto Subtitles:", list(auto_subs.keys()) if auto_subs else "None")
            
            # Check if we can get a URL for transcript
            best_lang = None
            if subtitles and 'vi' in subtitles: best_lang = ('vi', subtitles['vi'])
            elif subtitles and 'en' in subtitles: best_lang = ('en', subtitles['en'])
            elif auto_subs and 'vi' in auto_subs: best_lang = ('vi', auto_subs['vi'])
            elif auto_subs and 'en' in auto_subs: best_lang = ('en', auto_subs['en'])
            
            if best_lang:
                print(f"Success! Found {best_lang[0]} transcript.")
                best_format = next((f for f in best_lang[1] if f.get('ext') == 'json3'), best_lang[1][0])
                print(f"Fetching: {best_format['url'][:50]}...")
                res = requests.get(best_format['url'], headers={'User-Agent': 'Mozilla/5.0'})
                if res.status_code == 200:
                    data = res.json()
                    print(f"JSON Keys: {list(data.keys())}")
                else:
                    print(f"HTTP Error: {res.status_code}")
                    print(f"Body snippet: {res.text[:500]}")
            else:
                print("No vi or en transcripts found via yt-dlp either.")
                
    except Exception as e:
        print(f"yt-dlp Error: {e}")

if __name__ == "__main__":
    vid = sys.argv[1] if len(sys.argv) > 1 else "dQw4w9WgXcQ"
    verify_ytdlp(vid)
