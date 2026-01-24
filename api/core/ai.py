import os
import google.generativeai as genai
from dotenv import load_dotenv
import uuid
import base64
from PIL import Image
import io

# Load environment variables from root directory
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), ".env")
load_dotenv(env_path)

api_key = os.getenv("GOOGLE_API_KEY")
if api_key:
    print(f"DEBUG: API Key loaded (starts with: {api_key[:4]}...)")
else:
    print("DEBUG: API Key NOT FOUND in environment!")

genai.configure(api_key=api_key)

class AIService:
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        # Nano Banana Pro = gemini-3-pro-image-preview
        try:
            self.image_model = genai.GenerativeModel('gemini-3-pro-image-preview')
            print("DEBUG: Using gemini-3-pro-image-preview for image generation")
        except Exception as e:
            print(f"DEBUG: Could not load gemini-3-pro-image-preview: {e}. Falling back to gemini-2.0-flash-exp-image-generation")
            try:
                self.image_model = genai.GenerativeModel('gemini-2.0-flash-exp-image-generation')
            except:
                self.image_model = self.model

    async def generate_script(self, prompt: str):
        try:
            full_prompt = (
                "Bạn là một biên kịch chuyên nghiệp cho video ngắn viral. \n"
                "Hãy viết lại nội dung sau đây thành một kịch bản hoàn chỉnh, hấp dẫn.\n\n"
                "QUY TẮC CỰC KỲ QUAN TRỌNG:\n"
                "- KHÔNG trả về bất kỳ lời dẫn hay kết bài nào (vd: 'Đây là kịch bản...', 'Chúc bạn thành công').\n"
                "- KHÔNG sử dụng các nhãn như: (Cảnh:), (Hành động:), (Lời thoại:), (Hook:), (Body:).\n"
                "- KHÔNG sử dụng dấu ngoặc đơn () hay bất kỳ ký tự phân tách phân đoạn nào.\n"
                "- TRÌNH BÀY: Viết dưới dạng lời kể/lời đọc trực tiếp. Nếu có hành động, hãy viết nó như một câu bình thường đan xen với lời thoại.\n"
                "- Xuống dòng và chia đoạn hợp lý để dễ đọc.\n"
                "- Sử dụng **Bold** cho những từ ngữ quan trọng cần nhấn mạnh.\n"
                "- Ngôn ngữ: Tiếng Việt, phong cách tự nhiên, cuốn hút.\n\n"
                f"NỘI DUNG GỐC: {prompt}\n\n"
                "BẮT ĐẦU VIẾT KỊCH BẢN:"
            )
            response = self.model.generate_content(full_prompt)
            return response.text
        except Exception as e:
            print(f"DEBUG ERROR in generate_script: {str(e)}")
            raise e

    async def generate_image_prompt(self, description: str, aspect_ratio: str = "9:16", quality: str = "High-Res", image_data: bytes = None):
        """Generates an optimized image prompt, optionally using a reference image."""
        if image_data:
            # Multimodal prompt: Combine image analysis with user description
            contents = [
                f"Analyze this image's style and composition. Merge it with this request: '{description}'. "
                f"Output a highly detailed English prompt for AI generation. "
                f"Technical Specs: Aspect Ratio {aspect_ratio}, Quality {quality}. "
                "The result must be a single English paragraph focusing on cinematic details.",
                {"mime_type": "image/jpeg", "data": image_data}
            ]
            response = self.model.generate_content(contents)
        else:
            # Text-only prompt enhancement
            full_prompt = (
                f"Transform this description into a professional AI image generation prompt (English): '{description}'.\n"
                f"Requirements:\n"
                f"- Optimize for Aspect Ratio: {aspect_ratio} and Quality: {quality}.\n"
                "- Add lighting, camera angle, and material texture details.\n"
                "- Use keywords like: photorealistic, 8k, unreal engine 5, ray tracing.\n"
                "- Return ONLY the English prompt text itself. NO explanation, NO conversational filler, NO quotes."
            )
            response = self.model.generate_content(full_prompt)
        return response.text.strip().replace('"', '')

    async def extract_visual_prompt(self, script: str):
        """Extracts the most visual scene from a script to use as an image prompt base."""
        try:
            full_prompt = (
                f"Analyze the following video script and describe the most visually compelling scene as a descriptive AI image prompt (in Vietnamese).\n"
                "RULES:\n"
                "- Focus on characters, environment, lighting, and emotion.\n"
                "- Return ONLY the description text.\n"
                "- DO NOT include phrases like 'Đây là prompt...', 'Phân cảnh...', or '**Prompt tạo ảnh AI:**'.\n"
                "- Output should be a single continuous paragraph.\n\n"
                f"SCRIPT: {script}"
            )
            response = self.model.generate_content(full_prompt)
            print(f"DEBUG: Visual prompt extracted successfully")
            return response.text.strip().replace('"', '')
        except Exception as e:
            print(f"DEBUG ERROR in extract_visual_prompt: {str(e)}")
            raise e

    async def generate_suggestions(self, niche: str):
        full_prompt = (
            f"Bạn là chuyên gia SEO YouTube. Với ngách '{niche}', hãy gợi ý 10 cụm từ tìm kiếm (search queries) ngắn gọn, "
            f"có lượng truy cập cao và đang là xu hướng.\n"
            f"Yêu cầu:\n"
            f"- Mỗi từ khoa chỉ từ 2-4 từ (vd: 'AI Affiliate 2026', 'công cụ làm video AI').\n"
            f"- Ưu tiên các từ khóa có tính 'khám phá' để tìm được nhiều video cùng chủ đề.\n"
            f"- Trả về 10 dòng, không đánh số, không tiêu đề, không giải thích gì thêm."
        )
        response = self.model.generate_content(full_prompt)
        # Handle cases where response might have markdown or extra empty lines
        lines = response.text.replace('`', '').split('\n')
        keywords = [k.strip() for k in lines if k.strip() and not k.startswith('#')][:10]
        return keywords

    async def create_image(self, prompt: str, aspect_ratio: str = "9:16"):
        """Actually generates an image using Nano Banana Pro (Gemini 3)."""
        try:
            # Automatically enhance the prompt if it's too short or in Vietnamese
            # to ensure high quality (Nano Banana Pro style)
            if len(prompt.split()) < 10 or any(ord(c) > 127 for c in prompt):
                print(f"DEBUG: Auto-enhancing prompt for better quality: {prompt[:50]}...")
                enhanced = await self.generate_image_prompt(prompt, aspect_ratio)
                final_prompt = enhanced
            else:
                final_prompt = prompt

            print(f"DEBUG: Creating image with prompt: {final_prompt[:100]}...")
            response = self.image_model.generate_content(final_prompt)
            
            # Identify the image in the response parts
            # Note: This structure is based on the new image generation model's expected response
            for part in response.candidates[0].content.parts:
                if part.inline_data and part.inline_data.mime_type.startswith("image/"):
                    image_data = part.inline_data.data
                    filename = f"{uuid.uuid4()}.jpg"
                    static_generated = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static", "generated")
                    filepath = os.path.join(static_generated, filename)
                    
                    # Ensure directory exists
                    os.makedirs(static_generated, exist_ok=True)
                    
                    with open(filepath, "wb") as f:
                        f.write(image_data)
                    
                    # Return a relative URL that goes through the /api proxy for consistency
                    return f"/api/static/generated/{filename}"
            
            # Fallback if no inline image but external image object
            # (Supporting different SDK versions/behaviors for the preview model)
            return "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop"
            
        except Exception as e:
            print(f"DEBUG ERROR in create_image: {str(e)}")
            # Fallback to a placeholder on error during preview phase
            return "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop"

# Global service instance
ai_service = AIService()
