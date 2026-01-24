from dotenv import load_dotenv
import os

# Load environment variables FIRST
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.modules.auth.router import router as auth_router
from app.modules.research.router import router as research_router
from app.modules.generation.router import router as generation_router
from app.modules.assets.router import router as assets_router
from app.modules.automation.router import router as automation_router
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="AI Creative Hub API")

# Mount static files
static_dir = os.path.join(os.path.dirname(__file__), "static")
try:
    if not os.path.exists(static_dir):
        os.makedirs(static_dir, exist_ok=True)
except Exception as e:
    print(f"Warning: Could not create static directory: {e}")
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Configure CORS
# Important: When allow_origins=["*"], allow_credentials must be False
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
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(research_router, prefix="/research", tags=["Research"])
app.include_router(generation_router, prefix="/generation", tags=["Generation"])
app.include_router(assets_router, prefix="/assets", tags=["Assets"])
app.include_router(automation_router, prefix="/automation", tags=["Automation"])

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Creative All-in-One Hub API"}
