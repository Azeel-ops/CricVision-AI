from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from database import engine

router = APIRouter()


@router.get("/venues")
def get_venues():
    with engine.connect() as connection:
        result = connection.execute(
            text(
                """
                SELECT venue_name
                FROM venue_stats
                ORDER BY venue_name
                """
            )
        )

        venues = [row[0] for row in result]

    return venues


@router.get("/venue/{venue_name}")
def get_venue_details(venue_name: str):
    with engine.connect() as connection:
        result = connection.execute(
            text(
                """
                SELECT
                    venue_name,
                    matches,
                    average_first_innings_score,
                    highest_total,
                    lowest_total,
                    teams_played
                FROM venue_stats
                WHERE LOWER(venue_name) = LOWER(:venue_name)
                """
            ),
            {"venue_name": venue_name},
        ).mappings().first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Venue statistics not found"
        )

    return {
        "venue": result["venue_name"],
        "matches": result["matches"],
        "average_first_innings_score": float(
            result["average_first_innings_score"]
        ),
        "highest_total": result["highest_total"],
        "lowest_total": result["lowest_total"],
        "teams_played": result["teams_played"],
    }