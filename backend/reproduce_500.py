import asyncio
import os
from dotenv import load_dotenv
import google.generativeai as genai

async def test_extract():
    load_dotenv()
    genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
    model = genai.GenerativeModel('models/gemini-flash-latest')
    
    script = "Chào mừng bạn đến với hướng dẫn trồng sen đá. Bước 1: Chuẩn bị đất. Bước 2: Tưới nước."
    full_prompt = (
        f"Dựa trên kịch bản video sau, hãy chọn ra 1 phân cảnh có hình ảnh đắt giá nhất "
        "và mô tả nó thành một prompt tạo ảnh AI (bằng tiếng Việt).\n"
        "Yêu cầu: Tập trung vào nhân vật, bối cảnh và cảm xúc.\n\n"
        f"KỊCH BẢN: {script}"
    )
    
    try:
        print("Sending request to Gemini...")
        response = model.generate_content(full_prompt)
        print("Response received:", response.text)
    except Exception as e:
        print("Error during generation:", str(e))

if __name__ == "__main__":
    asyncio.run(test_extract())
