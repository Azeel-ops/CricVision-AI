import os
from pathlib import Path

from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy import text

from database import check_database_connection, engine
from api.live_matches import router as live_matches_router
from api.teams import router as teams_router
from api.head_to_head import router as head_to_head_router
from api.team_details import router as team_details_router
from api.venues import router as venues_router
from api.players import router as players_router
from api.player_details import router as player_details_router
from api.ai_insights import router as ai_insights_router
from api.what_if import router as what_if_router
from api.ai_chat import router as ai_chat_router
from api.match_archive import router as match_archive_router


BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"
FRONTEND_DIST = (BASE_DIR / "frontend" / "dist").resolve()

app = FastAPI(title="CricVision AI")


# ============================================================
# CORS (supports single-URL origin, localhost dev, and ALLOWED_ORIGINS)
# ============================================================

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# API ROUTES (prefixed with /api to avoid colliding with SPA routes)
# ============================================================

api_router = APIRouter(prefix="/api")


@api_router.get("")
@api_router.get("/")
def api_home():
    return {
        "project": "CricVision AI",
        "status": "Backend is running successfully!",
    }


@api_router.get("/ping")
def ping():
    # Lightweight DB-free keep-alive endpoint so uptime monitors
    # do not wake a serverless PostgreSQL database unnecessarily.
    return {"status": "ok"}


@api_router.get("/about")
def about():
    return {
        "application": "CricVision AI",
        "developer": "Azeel Mohamed",
        "purpose": "Live and Historical Cricket Data Analytics Platform",
    }


@api_router.get("/health")
def health():
    db_status = check_database_connection()
    return {
        "status": "healthy" if db_status["connected"] else "degraded",
        "server": "running",
        "version": "1.0",
        "database": db_status,
        "frontend_built": (FRONTEND_DIST / "index.html").is_file(),
    }


@api_router.get("/stats")
def get_stats():
    total_matches = (
        sum(1 for f in DATASET_FOLDER.iterdir() if f.suffix == ".json")
        if DATASET_FOLDER.is_dir()
        else 0
    )

    # In cloud deployments without the 3.7 GB raw JSON dataset folder,
    # fall back to the matches count stored in PostgreSQL.
    if total_matches == 0:
        try:
            with engine.connect() as connection:
                total_matches = int(
                    connection.execute(text("SELECT COUNT(*) FROM matches")).scalar_one()
                )
        except Exception:
            total_matches = 0

    return {
        "total_matches": total_matches,
    }


api_router.include_router(teams_router)
api_router.include_router(head_to_head_router)
api_router.include_router(team_details_router)
api_router.include_router(venues_router)
api_router.include_router(players_router)
api_router.include_router(player_details_router)
api_router.include_router(live_matches_router)
api_router.include_router(ai_insights_router)
api_router.include_router(what_if_router)
api_router.include_router(ai_chat_router)
api_router.include_router(match_archive_router)

app.include_router(api_router)


# ============================================================
# FRONTEND STATIC FILES + REACT ROUTER SPA FALLBACK
# ============================================================

@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")

    if not FRONTEND_DIST.is_dir():
        raise HTTPException(
            status_code=503,
            detail="Frontend build not found. Run 'npm run build' in frontend/ or start.ps1.",
        )

    if full_path:
        candidate = (FRONTEND_DIST / full_path).resolve()
        if candidate.is_relative_to(FRONTEND_DIST) and candidate.is_file():
            return FileResponse(candidate)

    index_file = FRONTEND_DIST / "index.html"
    if not index_file.is_file():
        raise HTTPException(
            status_code=503,
            detail="frontend/dist/index.html not found. Run 'npm run build' in frontend/.",
        )

    return FileResponse(index_file)