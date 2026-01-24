from fastapi import APIRouter, HTTPException
from typing import Optional
from api.modules.research.youtube_service import youtube_service
from pydantic import BaseModel

router = APIRouter()

class SearchRequest(BaseModel):
    query: str
    max_results: int = 10
    language: Optional[str] = None
    time_period: str = "week" # 'day', 'week', 'month'
    duration: str = "any" # 'any', 'short', 'medium', 'long'

class KeywordRequest(BaseModel):
    niche: str

@router.post("/youtube/keywords")
async def get_keywords(request: KeywordRequest):
    try:
        from api.core.ai import ai_service
        return await ai_service.generate_suggestions(request.niche)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/youtube/search")
async def search_youtube(request: SearchRequest):
    try:
        return youtube_service.search_trending_videos(
            request.query, 
            request.max_results, 
            request.language, 
            request.time_period,
            request.duration
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/youtube/transcript/{video_id}")
async def get_video_transcript(video_id: str):
    transcript = youtube_service.get_transcript(video_id)
    return {
        "video_id": video_id, 
        "transcript": transcript if transcript else "Không có bản phụ đề khả dụng.",
        "success": True if transcript else False
    }

@router.get("/")
async def get_research():
    return {"message": "Research module active"}
