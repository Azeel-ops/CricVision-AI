from fastapi import APIRouter
from sqlalchemy import text

from database import engine

router = APIRouter()


@router.get("/players")
def get_players():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT player_name FROM players ORDER BY player_name")
        )

        players = [row[0] for row in result]

    return players