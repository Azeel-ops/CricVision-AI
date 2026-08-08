from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from database import engine

router = APIRouter()


@router.get("/team/{team_name}")
def get_team_details(team_name: str):
    team_name = team_name.strip()

    with engine.connect() as connection:
        result = connection.execute(
            text(
                """
                SELECT
                    COUNT(*) AS played,

                    COUNT(*) FILTER (
                        WHERE winner = :team_name
                    ) AS won,

                    COUNT(*) FILTER (
                        WHERE winner IS NULL
                        OR winner NOT IN (team1, team2)
                    ) AS no_result

                FROM matches

                WHERE match_type = 'T20'
                AND gender = 'male'

                AND (
                    team1 = :team_name
                    OR team2 = :team_name
                )
                """
            ),
            {
                "team_name": team_name
            }
        ).mappings().one()

    played = result["played"]
    won = result["won"]
    no_result = result["no_result"]

    if played == 0:
        raise HTTPException(
            status_code=404,
            detail="No men's T20 data found for this team"
        )

    lost = played - won - no_result

    win_percentage = (
        (won / played) * 100
        if played > 0
        else 0
    )

    return {
        "team": team_name,
        "matches_played": played,
        "matches_won": won,
        "matches_lost": lost,
        "no_result": no_result,
        "win_percentage": round(win_percentage, 2)
    }