import yt_dlp
import requests

def check_video_subs(video_id):
    url = f"https://www.youtube.com/watch?v={video_id}"
    print(f"--- Diagnosing: {video_id} ---")
    ydl_opts = {
        'skip_download': True,
        'writesubtitles': True,
        'writeautomaticsub': True,
        'quiet': True,
        'no_warnings': True,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        try:
            info = ydl.extract_info(url, download=False)
            subs = info.get('subtitles', {})
            auto = info.get('automatic_captions', {})
            print(f"- Manual Subs: {list(subs.keys())}")
            print(f"- Auto Subs: {list(auto.keys())[:10]}... (Total: {len(auto)})")
            
            # Check if any English variant exists
            en_vars = [k for k in auto.keys() if k.startswith('en')]
            print(f"- English Variants Found: {en_vars}")
            
            # Check for 429 if we try to fetch
            if en_vars:
                lang = en_vars[0]
                entry = auto[lang]
                best_format = next((f for f in entry if f.get('ext') == 'json3'), entry[0])
                headers = {'User-Agent': 'Mozilla/5.0'}
                res = requests.get(best_format['url'], headers=headers)
                print(f"- Fetch {lang} result: {res.status_code}")
                if res.status_code == 429:
                    print(f"- REASON: 429 Too Many Requests (Blocked by YouTube)")
        except Exception as e:
            print(f"- ERROR: {e}")

if __name__ == "__main__":
    import sys
    # Test with the user's problematic video
    check_video_subs("4YJUHyfrTIw")
    # Test with another English video if provided
    if len(sys.argv) > 1:
        check_video_subs(sys.argv[1])
