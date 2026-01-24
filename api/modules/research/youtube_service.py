import os
from googleapiclient.discovery import build
from datetime import datetime, timedelta
from youtube_transcript_api import YouTubeTranscriptApi
import yt_dlp
import requests
from typing import List, Dict, Optional

class YouTubeService:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self._youtube = None

    @property
    def youtube(self):
        if not self._youtube:
            if not self.api_key:
                self.api_key = os.getenv("GOOGLE_API_KEY")
            if not self.api_key:
                print("DEBUG ERROR: GOOGLE_API_KEY is not set for YouTubeService")
                raise ValueError("GOOGLE_API_KEY is not set")
            try:
                self._youtube = build("youtube", "v3", developerKey=self.api_key, static_discovery=True)
                print("DEBUG: YouTube service built successfully with static discovery")
            except Exception as e:
                print(f"DEBUG ERROR building YouTube service: {str(e)}")
                raise e
        return self._youtube

    def search_trending_videos(self, query: str, max_results: int = 10, language: str = None, time_period: str = "week", duration: str = "any") -> List[Dict]:
        now = datetime.utcnow()
        if time_period == "day":
            published_after = (now - timedelta(days=1)).isoformat() + "Z"
        elif time_period == "month":
            published_after = (now - timedelta(days=30)).isoformat() + "Z"
        else:
            published_after = (now - timedelta(days=7)).isoformat() + "Z"
        
        search_params = {
            "q": query,
            "part": "snippet",
            "type": "video",
            "maxResults": max_results,
            "order": "viewCount",
            "publishedAfter": published_after,
            "videoDuration": duration if duration != "any" else "any"
        }
        if language:
            search_params["relevanceLanguage"] = language

        try:
            request = self.youtube.search().list(**search_params)
            response = request.execute()
            print(f"DEBUG: YouTube search successful, found {len(response.get('items', []))} items")
        except Exception as e:
            print(f"DEBUG ERROR in YouTube search: {str(e)}")
            raise e

        video_ids = [item["id"]["videoId"] for item in response.get("items", [])]
        if not video_ids: return []

        details_request = self.youtube.videos().list(
            part="snippet,statistics,contentDetails",
            id=",".join(video_ids)
        )
        details_response = details_request.execute()

        videos = []
        for item in details_response.get("items", []):
            snippet = item["snippet"]
            stats = item["statistics"]
            content = item["contentDetails"]
            view_count = int(stats.get("viewCount", 0))
            like_count = int(stats.get("likeCount", 0))
            engagement_rate = (like_count / view_count * 100) if view_count > 0 else 0

            videos.append({
                "id": item["id"],
                "title": snippet["title"],
                "thumbnail": snippet["thumbnails"]["high"]["url"],
                "author": snippet["channelTitle"],
                "description": snippet["description"],
                "url": f"https://www.youtube.com/watch?v={item['id']}",
                "published_at": snippet["publishedAt"],
                "tags": snippet.get("tags", []),
                "duration": content.get("duration"),
                "views": view_count,
                "likes": like_count,
                "comments": int(stats.get("commentCount", 0)),
                "engagement_rate": round(engagement_rate, 2),
                "stats_text": f"{self._format_views(view_count)} views",
            })
        return videos

    def get_transcript(self, video_id: str) -> Optional[str]:
        try:
            # Try to get manually created transcripts first
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            
            try:
                # Prefer Vietnamese or English (Manual)
                transcript = transcript_list.find_transcript(['vi', 'en'])
            except:
                try:
                    # Look for ANY manual transcript
                    transcript = transcript_list.find_manually_created_transcript(['vi', 'en', 'fr', 'es', 'zh'])
                except:
                    try:
                        # Look for ANY auto-generated transcript
                        transcript = transcript_list.find_generated_transcript(['vi', 'en'])
                    except:
                        # Fallback to the first available transcript
                        transcript = next(iter(transcript_list))
            
            data = transcript.fetch()
            return " ".join([t['text'] for t in data])
        except Exception as e:
            print(f"YouTubeTranscriptApi fail for {video_id}: {e}")

        # 2. Try yt-dlp metadata extraction (no download)
        try:
            url = f"https://www.youtube.com/watch?v={video_id}"
            import yt_dlp
            import requests

            ydl_opts = {
                'skip_download': True,
                'writesubtitles': True,
                'writeautomaticsub': True,
                'quiet': True,
                'no_warnings': True,
            }
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=False)
                subtitles = info.get('subtitles', {})
                auto_subs = info.get('automatic_captions', {})
                
                # Search priority
                search_langs = ['vi', 'en', 'en-orig', 'en-US', 'en-GB']
                entry = None
                for lang in search_langs:
                    if lang in subtitles: entry = subtitles[lang]; break
                if not entry:
                    for lang in search_langs:
                        if lang in auto_subs: entry = auto_subs[lang]; break
                
                if not entry and (subtitles or auto_subs):
                    all_available = {**subtitles, **auto_subs}
                    entry = next(iter(all_available.values()))

                if entry:
                    best_format = next((f for f in entry if f.get('ext') == 'json3'), entry[0])
                    # Crucial: Use browser headers to avoid 429
                    headers = {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': '*/*',
                        'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
                        'Referer': 'https://www.youtube.com/',
                    }
                    res = requests.get(best_format['url'], headers=headers, timeout=10)
                    if res.status_code == 200:
                        data = res.json()
                        text_list = []
                        # Handle events
                        for event in data.get('events', []):
                            if 'segs' in event:
                                segs = [s.get('utf8') for s in event['segs'] if s.get('utf8') and s.get('utf8') != '\n']
                                if segs: text_list.append(" ".join(segs))
                            elif 'text' in event:
                                text_list.append(event['text'])
                        
                        # Handle segments
                        if not text_list:
                            for segment in data.get('segments', []):
                                if 'utf8' in segment: text_list.append(segment['utf8'])
                        
                        if text_list:
                            return " ".join(text_list)
                    else:
                        print(f"Fallback HTTP {res.status_code} for {video_id}")
        except Exception as e:
            print(f"yt-dlp fallback fail for {video_id}: {e}")

        return None

    def _format_views(self, views: int) -> str:
        if views >= 1000000: return f"{views/1000000:.1f}M"
        if views >= 1000: return f"{views/1000:.1f}K"
        return str(views)

youtube_service = YouTubeService()
