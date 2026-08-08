from fastapi import APIRouter
from sqlalchemy import text

from database import engine

router = APIRouter()


@router.get("/teams")
def get_teams():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT team_name FROM teams ORDER BY team_name")
        )

        teams = [row[0] for row in result]

    return teams