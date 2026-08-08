from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from database import engine

router = APIRouter()


@router.get("/player/{player_name}")
def get_player_details(
    player_name: str,
    scope: str = Query(default="overall")
):
    player_name = player_name.strip()
    scope = scope.strip().lower()

    if scope not in ["overall", "t20i"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid scope. Use 'overall' or 't20i'."
        )

    table_name = (
        "player_stats_t20i"
        if scope == "t20i"
        else "player_stats"
    )

    with engine.connect() as connection:
        result = connection.execute(
            text(
                f"""
                SELECT
                    player_name,
                    matches,
                    innings,
                    runs,
                    balls_faced,
                    highest_score,
                    batting_average,
                    strike_rate,
                    fours,
                    sixes,
                    fifties,
                    hundreds,
                    ducks
                FROM {table_name}
                WHERE LOWER(player_name) = LOWER(:player_name)
                """
            ),
            {
                "player_name": player_name
            }
        ).mappings().first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Player statistics not found for this scope"
        )

    return {
        "player": result["player_name"],
        "scope": scope,
        "matches": result["matches"],
        "innings": result["innings"],
        "runs": result["runs"],
        "balls_faced": result["balls_faced"],
        "highest_score": result["highest_score"],
        "batting_average": float(
            result["batting_average"]
        ),
        "strike_rate": float(
            result["strike_rate"]
        ),
        "fours": result["fours"],
        "sixes": result["sixes"],
        "fifties": result["fifties"],
        "hundreds": result["hundreds"],
        "ducks": result["ducks"],
    }