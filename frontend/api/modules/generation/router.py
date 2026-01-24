from fastapi import APIRouter, HTTPException, File, UploadFile, Form
from pydantic import BaseModel
from typing import Optional
from app.core.ai import AIService

router = APIRouter()
ai_service = AIService()

class ScriptRequest(BaseModel):
    prompt: str

class VisualPromptRequest(BaseModel):
    script: str

@router.post("/script")
async def generate_script(request: ScriptRequest):
    try:
        script = await ai_service.generate_script(request.prompt)
        return {"script": script}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/image-prompt")
async def generate_image_prompt(
    prompt: str = Form(...),
    aspect_ratio: str = Form("9:16"),
    quality: str = Form("High-Res"),
    image: Optional[UploadFile] = File(None)
):
    try:
        image_data = await image.read() if image else None
        enhanced_prompt = await ai_service.generate_image_prompt(
            description=prompt, 
            aspect_ratio=aspect_ratio, 
            quality=quality, 
            image_data=image_data
        )
        return {"enhanced_prompt": enhanced_prompt}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/extract-visual-prompt")
async def extract_visual_prompt(request: VisualPromptRequest):
    try:
        visual_prompt = await ai_service.extract_visual_prompt(request.script)
        return {"visual_prompt": visual_prompt}
    except Exception as e:
        print(f"ROUTER ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate")
async def generate_image(
    prompt: str = Form(...),
    aspect_ratio: str = Form("9:16"),
    quality: str = Form("High-Res")
):
    try:
        image_url = await ai_service.create_image(prompt, aspect_ratio)
        return {
            "status": "success",
            "url": image_url,
            "prompt_used": prompt
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def get_generation_status():
    return {"status": "Generation module is active"}
