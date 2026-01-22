from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_automation_status():
    return {"status": "Automation module is active"}
