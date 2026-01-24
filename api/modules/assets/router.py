from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_assets_status():
    return {"status": "Assets module is active"}
