import google.generativeai as genai
import os
from dotenv import load_dotenv

env_path = os.path.join(os.getcwd(), ".env")
load_dotenv(env_path)

api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

print(f"API Key: {api_key[:10]}...")

try:
    print("Listing models with image capability...")
    for m in genai.list_models():
        if 'image' in m.name or 'imagen' in m.name:
            print(f"- {m.name} (Methods: {m.supported_generation_methods})")
except Exception as e:
    print(f"Error listing models: {e}")
