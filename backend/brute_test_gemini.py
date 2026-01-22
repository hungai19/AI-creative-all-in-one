import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
print(f"Using API Key: {api_key[:10]}...")

genai.configure(api_key=api_key)

models_to_test = [
    'models/gemini-2.0-flash', 
    'models/gemini-flash-latest', 
    'models/gemini-pro-latest'
]

for model_name in models_to_test:
    print(f"\nTesting model: {model_name}")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello")
        print(f"SUCCESS: {response.text[:20]}...")
    except Exception as e:
        print(f"FAILED: {e}")
