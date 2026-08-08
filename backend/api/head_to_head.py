from fastapi import APIRouter
from sqlalchemy import text

from database import engine


router = APIRouter()


@router.get("/head-to-head")
def get_head_to_head(team1: str, team2: str):

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT
                    COUNT(*) AS total_matches,

                    COUNT(*) FILTER (
                        WHERE winner = :team1
                    ) AS team1_wins,

                    COUNT(*) FILTER (
                        WHERE winner = :team2
                    ) AS team2_wins,

                    COUNT(*) FILTER (
                        WHERE winner IS NULL
                        OR winner NOT IN (:team1, :team2)
                    ) AS no_result

                FROM matches

                WHERE match_type = 'T20'
                AND gender = 'male'

                AND (
                    (
                        team1 = :team1
                        AND team2 = :team2
                    )

                    OR

                    (
                        team1 = :team2
                        AND team2 = :team1
                    )
                )
            """),

            {
                "team1": team1,
                "team2": team2
            }
        ).mappings().one()


    total_matches = result["total_matches"]
    team1_wins = result["team1_wins"]
    team2_wins = result["team2_wins"]
    no_result = result["no_result"]


    return {
        "team1": team1,
        "team2": team2,
        "total_matches": total_matches,
        "team1_wins": team1_wins,
        "team2_wins": team2_wins,
        "no_result": no_result
    }