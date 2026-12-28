import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text


BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent

# Load root .env first, then allow backend/.env to override if present
load_dotenv(ROOT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env", override=True)

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. Add it to your .env file, e.g.:\n"
        "DATABASE_URL=postgresql://postgres:<password>@127.0.0.1:5432/cricvision_db"
    )

# SQLAlchemy 2.0 requires postgresql:// instead of the legacy postgres:// scheme
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = (
    {"connect_timeout": 5}
    if DATABASE_URL.startswith(("postgresql://", "postgresql+psycopg2://", "postgresql+psycopg://"))
    else {}
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)


def check_database_connection() -> dict:
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
            tables = [
                "teams",
                "players",
                "venues",
                "matches",
                "venue_stats",
                "player_stats",
                "player_stats_t20i",
                "player_bowling_stats_t20",
                "player_bowling_stats_t20i",
                "player_team_map",
                "player_team_map_t20",
            ]
            counts = {}
            for table in tables:
                try:
                    counts[table] = connection.execute(
                        text(f"SELECT COUNT(*) FROM {table}")
                    ).scalar_one()
                except Exception:
                    counts[table] = None
        return {"connected": True, "tables": counts}
    except Exception as error:
        return {"connected": False, "error": str(error)}
