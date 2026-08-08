from fastapi import FastAPI
from api.live_matches import router as live_matches_router
from fastapi.middleware.cors import CORSMiddleware
from api.teams import router as teams_router
from api.head_to_head import router as head_to_head_router
from api.team_details import router as team_details_router
from api.venues import router as venues_router
from api.players import router as players_router
from api.player_details import router as player_details_router
from api.venues import router as venues_router
from utils.match_loader import load_all_matches
from api.ai_insights import router as ai_insights_router
import os
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def home():
    return {
        "project": "CricVision AI",
        "status": "Backend is running successfully!"
    }

@app.get("/about")
def about():
    return {
        "application": "CricVision AI",
        "developer": "Azeel Mohamed",
        "purpose": "Live and Historical Cricket Data Analytics Platform"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "server": "running",
        "version": "1.0"
    }


@app.get("/stats")
def get_stats():
    dataset_folder = "../datasets/cricksheet"

    total_matches = len([
        file
        for file in os.listdir(dataset_folder)
        if file.endswith(".json")
    ])

    return {
        "total_matches": total_matches
    }
app.include_router(teams_router)
app.include_router(head_to_head_router)
app.include_router(team_details_router)
app.include_router(venues_router)
app.include_router(players_router)
app.include_router(player_details_router)
app.include_router(live_matches_router)
app.include_router(venues_router)
app.include_router(ai_insights_router)