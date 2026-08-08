from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from database import engine


router = APIRouter()


# ============================================================
# MATCH WINNER PREDICTION
# ============================================================

@router.get("/ai/match-prediction")
def predict_match(team1: str, team2: str):

    team1 = team1.strip()
    team2 = team2.strip()

    if not team1 or not team2:
        raise HTTPException(
            status_code=400,
            detail="Please provide both teams."
        )

    if team1.lower() == team2.lower():
        raise HTTPException(
            status_code=400,
            detail="Please select two different teams."
        )

    with engine.connect() as connection:

        team1_stats = connection.execute(
            text("""
                SELECT
                    COUNT(*) AS matches,
                    COUNT(*) FILTER (
                        WHERE winner = :team
                    ) AS wins

                FROM matches

                WHERE match_type = 'T20'
                AND gender = 'male'

                AND (
                    team1 = :team
                    OR team2 = :team
                )
            """),
            {
                "team": team1
            }
        ).mappings().one()


        team2_stats = connection.execute(
            text("""
                SELECT
                    COUNT(*) AS matches,
                    COUNT(*) FILTER (
                        WHERE winner = :team
                    ) AS wins

                FROM matches

                WHERE match_type = 'T20'
                AND gender = 'male'

                AND (
                    team1 = :team
                    OR team2 = :team
                )
            """),
            {
                "team": team2
            }
        ).mappings().one()


        h2h = connection.execute(
            text("""
                SELECT
                    COUNT(*) AS total_matches,

                    COUNT(*) FILTER (
                        WHERE winner = :team1
                    ) AS team1_wins,

                    COUNT(*) FILTER (
                        WHERE winner = :team2
                    ) AS team2_wins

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


    if team1_stats["matches"] == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No men's T20 data found for {team1}."
        )

    if team2_stats["matches"] == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No men's T20 data found for {team2}."
        )


    team1_win_rate = (
        team1_stats["wins"]
        / team1_stats["matches"]
    ) * 100

    team2_win_rate = (
        team2_stats["wins"]
        / team2_stats["matches"]
    ) * 100


    decided_h2h = (
        h2h["team1_wins"]
        + h2h["team2_wins"]
    )

    if decided_h2h > 0:

        team1_h2h_rate = (
            h2h["team1_wins"]
            / decided_h2h
        ) * 100

        team2_h2h_rate = (
            h2h["team2_wins"]
            / decided_h2h
        ) * 100

    else:

        team1_h2h_rate = 50
        team2_h2h_rate = 50


    team1_score = (
        0.60 * team1_win_rate
        + 0.40 * team1_h2h_rate
    )

    team2_score = (
        0.60 * team2_win_rate
        + 0.40 * team2_h2h_rate
    )


    total_score = team1_score + team2_score

    if total_score > 0:

        team1_probability = (
            team1_score / total_score
        ) * 100

        team2_probability = (
            team2_score / total_score
        ) * 100

    else:

        team1_probability = 50
        team2_probability = 50


    team1_probability = round(
        team1_probability,
        2
    )

    team2_probability = round(
        team2_probability,
        2
    )


    if team1_probability > team2_probability:

        predicted_winner = team1

    elif team2_probability > team1_probability:

        predicted_winner = team2

    else:

        predicted_winner = "Too close to call"


    confidence_difference = round(
        abs(
            team1_probability
            - team2_probability
        ),
        2
    )


    return {
        "team1": team1,
        "team2": team2,

        "team1_probability": team1_probability,
        "team2_probability": team2_probability,

        "predicted_winner": predicted_winner,

        "confidence_difference":
            confidence_difference,

        "team1_historical_win_rate":
            round(team1_win_rate, 2),

        "team2_historical_win_rate":
            round(team2_win_rate, 2),

        "head_to_head_matches":
            h2h["total_matches"],

        "team1_head_to_head_wins":
            h2h["team1_wins"],

        "team2_head_to_head_wins":
            h2h["team2_wins"]
    }


# ============================================================
# TEAM STRENGTH ANALYSIS
# ============================================================

@router.get("/ai/team-strength")
def team_strength(team1: str, team2: str):

    team1 = team1.strip()
    team2 = team2.strip()

    if not team1 or not team2:
        raise HTTPException(
            status_code=400,
            detail="Please provide both teams."
        )

    if team1.lower() == team2.lower():
        raise HTTPException(
            status_code=400,
            detail="Please select two different teams."
        )


    with engine.connect() as connection:

        def get_team_stats(team_name):

            return connection.execute(
                text("""
                    SELECT
                        COUNT(*) AS matches,

                        COUNT(*) FILTER (
                            WHERE winner = :team
                        ) AS wins,

                        COUNT(*) FILTER (
                            WHERE winner IS NULL
                        ) AS no_result

                    FROM matches

                    WHERE match_type = 'T20'
                    AND gender = 'male'

                    AND (
                        team1 = :team
                        OR team2 = :team
                    )
                """),
                {
                    "team": team_name
                }
            ).mappings().one()


        stats1 = get_team_stats(team1)
        stats2 = get_team_stats(team2)


    if stats1["matches"] == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No men's T20 data found for {team1}."
        )

    if stats2["matches"] == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No men's T20 data found for {team2}."
        )


    team1_losses = (
        stats1["matches"]
        - stats1["wins"]
        - stats1["no_result"]
    )

    team2_losses = (
        stats2["matches"]
        - stats2["wins"]
        - stats2["no_result"]
    )


    team1_win_rate = (
        stats1["wins"]
        / stats1["matches"]
    ) * 100

    team2_win_rate = (
        stats2["wins"]
        / stats2["matches"]
    ) * 100


    team1_strength = round(
        team1_win_rate,
        2
    )

    team2_strength = round(
        team2_win_rate,
        2
    )


    if team1_strength > team2_strength:

        stronger_team = team1

    elif team2_strength > team1_strength:

        stronger_team = team2

    else:

        stronger_team = "Equal Strength"


    strength_difference = round(
        abs(
            team1_strength
            - team2_strength
        ),
        2
    )


    return {
        "team1": {
            "name": team1,
            "matches": stats1["matches"],
            "wins": stats1["wins"],
            "losses": team1_losses,
            "no_result": stats1["no_result"],
            "win_rate": round(
                team1_win_rate,
                2
            ),
            "strength_score": team1_strength
        },

        "team2": {
            "name": team2,
            "matches": stats2["matches"],
            "wins": stats2["wins"],
            "losses": team2_losses,
            "no_result": stats2["no_result"],
            "win_rate": round(
                team2_win_rate,
                2
            ),
            "strength_score": team2_strength
        },

        "stronger_team": stronger_team,

        "strength_difference":
            strength_difference,

        "scope": "Men's T20"
    }