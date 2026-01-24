import google.generativeai as genai
import os
from dotenv import load_dotenv

env_path = os.path.join(os.getcwd(), ".env")
load_dotenv(env_path)

api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

model_name = 'gemini-3-pro-image-preview'
print(f"Testing model: {model_name}")
model = genai.GenerativeModel(model_name)

try:
    response = model.generate_content("A beautiful banana tree with golden bananas, 8k, cinematic.")
    print("Response received.")
    
    for i, part in enumerate(response.candidates[0].content.parts):
        print(f"Part {i}: {type(part)}")
        if hasattr(part, 'inline_data') and part.inline_data:
            print(f" - MIME Type: {part.inline_data.mime_type}")
            print(f" - Data length: {len(part.inline_data.data)}")
        elif hasattr(part, 'text'):
            print(f" - Text: {part.text[:100]}...")
except Exception as e:
    print(f"Error: {e}")
