from dotenv import load_dotenv
import os
import sys

# Đảm bảo PYTHONPATH nhận diện thư mục hiện tại (thư mục dự án gốc)
# Vercel sẽ gọi /api/index.py, nên ta cần add gốc dự án để nhận diện gói 'api'
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load environment variables FIRST
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.modules.auth.router import router as auth_router
from api.modules.research.router import router as research_router
from api.modules.generation.router import router as generation_router
from api.modules.assets.router import router as assets_router
from api.modules.automation.router import router as automation_router
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="AI Creative Hub API")

# Mount static files (Xử lý an toàn cho Serverless)
static_dir = os.path.join(os.path.dirname(__file__), "static")
try:
    if not os.path.exists(static_dir):
        # Trên môi trường serverless thực tế, việc này có thể thất bại
        # nhưng ta vẫn bọc lại để chạy ở Local mượt mà
        os.makedirs(static_dir, exist_ok=True)
except Exception as e:
    print(f"Warning: Could not create static directory: {e}")

app.mount("/api/static", StaticFiles(directory=static_dir), name="static")

# Configure CORS
# Khi gộp chung, thực tế CORS sẽ ít khắt khe hơn vì cùng domain
allowed_origins_str = os.getenv("ALLOWED_ORIGINS", "*")
allowed_origins = allowed_origins_str.split(",")
is_wildcard = "*" in allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False if is_wildcard else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Auth"])
app.include_router(research_router, prefix="/api/research", tags=["Research"])
app.include_router(generation_router, prefix="/api/generation", tags=["Generation"])
app.include_router(assets_router, prefix="/api/assets", tags=["Assets"])
app.include_router(automation_router, prefix="/api/automation", tags=["Automation"])

@app.get("/api/python")
def read_root():
    return {"message": "Welcome to AI Creative Integrated API"}

@app.get("/api")
def read_root_alias():
    return {"message": "AI Creative API is active"}
