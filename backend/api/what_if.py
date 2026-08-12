from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from database import engine


router = APIRouter()


@router.get("/what-if")
def what_if_simulator(
    batting_team: str,
    bowling_team: str,
    target: int,
    current_score: int,
    overs_remaining: float,
    wickets_in_hand: int
):

    batting_team = batting_team.strip()
    bowling_team = bowling_team.strip()

    # ========================================================
    # VALIDATION
    # ========================================================

    if not batting_team or not bowling_team:
        raise HTTPException(
            status_code=400,
            detail="Please provide both teams."
        )

    if batting_team.lower() == bowling_team.lower():
        raise HTTPException(
            status_code=400,
            detail="Please select two different teams."
        )

    if target <= 0:
        raise HTTPException(
            status_code=400,
            detail="Target must be greater than 0."
        )

    if current_score < 0:
        raise HTTPException(
            status_code=400,
            detail="Current score cannot be negative."
        )

    if overs_remaining < 0 or overs_remaining > 20:
        raise HTTPException(
            status_code=400,
            detail="Overs remaining must be between 0 and 20."
        )

    if wickets_in_hand < 0 or wickets_in_hand > 10:
        raise HTTPException(
            status_code=400,
            detail="Wickets in hand must be between 0 and 10."
        )


    # ========================================================
    # MATCH SITUATION
    # ========================================================

    runs_required = max(
        target - current_score,
        0
    )

    balls_remaining = round(
        overs_remaining * 6
    )


    # ========================================================
    # TARGET ALREADY ACHIEVED
    # ========================================================

    if runs_required == 0:
        return {
            "batting_team": batting_team,
            "bowling_team": bowling_team,

            "target": target,
            "current_score": current_score,

            "runs_required": 0,
            "overs_remaining": overs_remaining,
            "balls_remaining": balls_remaining,

            "wickets_in_hand": wickets_in_hand,

            "required_run_rate": 0,

            "batting_team_historical_win_rate": 0,
            "bowling_team_historical_win_rate": 0,

            "team_strength_adjustment": 0,

            "win_probability": 100,
            "loss_probability": 0,

            "situation": "Target achieved",

            "model_version": "CricVision What-If v1.1"
        }


    # ========================================================
    # CHASE FINISHED
    # ========================================================

    if balls_remaining <= 0 or wickets_in_hand == 0:
        return {
            "batting_team": batting_team,
            "bowling_team": bowling_team,

            "target": target,
            "current_score": current_score,

            "runs_required": runs_required,
            "overs_remaining": overs_remaining,
            "balls_remaining": 0,

            "wickets_in_hand": wickets_in_hand,

            "required_run_rate": 0,

            "batting_team_historical_win_rate": 0,
            "bowling_team_historical_win_rate": 0,

            "team_strength_adjustment": 0,

            "win_probability": 0,
            "loss_probability": 100,

            "situation": "Chase unsuccessful",

            "model_version": "CricVision What-If v1.1"
        }


    # ========================================================
    # REQUIRED RUN RATE
    # ========================================================

    required_run_rate = (
        runs_required / balls_remaining
    ) * 6


    # ========================================================
    # BASE SITUATION PROBABILITY
    # ========================================================

    probability = 50.0


    # Run-rate pressure

    if required_run_rate <= 6:
        probability += 25

    elif required_run_rate <= 8:
        probability += 15

    elif required_run_rate <= 10:
        probability += 5

    elif required_run_rate <= 12:
        probability -= 10

    elif required_run_rate <= 15:
        probability -= 25

    else:
        probability -= 40


    # Wickets available

    if wickets_in_hand >= 8:
        probability += 15

    elif wickets_in_hand >= 6:
        probability += 10

    elif wickets_in_hand >= 4:
        probability += 5

    elif wickets_in_hand <= 2:
        probability -= 15


    # Extreme final-over pressure

    if (
        balls_remaining <= 12
        and required_run_rate > 12
    ):
        probability -= 10


    # ========================================================
    # HISTORICAL TEAM PERFORMANCE
    # ========================================================

    with engine.connect() as connection:

        batting_stats = connection.execute(
            text(
                """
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
                """
            ),
            {
                "team": batting_team
            }
        ).mappings().one()


        bowling_stats = connection.execute(
            text(
                """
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
                """
            ),
            {
                "team": bowling_team
            }
        ).mappings().one()


    # ========================================================
    # HISTORICAL WIN RATES
    # ========================================================

    batting_matches = batting_stats["matches"]
    batting_wins = batting_stats["wins"]

    bowling_matches = bowling_stats["matches"]
    bowling_wins = bowling_stats["wins"]


    batting_win_rate = (
        batting_wins / batting_matches * 100
        if batting_matches > 0
        else 50
    )

    bowling_win_rate = (
        bowling_wins / bowling_matches * 100
        if bowling_matches > 0
        else 50
    )


    # ========================================================
    # TEAM STRENGTH ADJUSTMENT
    # ========================================================

    strength_difference = (
        batting_win_rate
        - bowling_win_rate
    )

    strength_adjustment = (
        strength_difference * 0.4
    )

    strength_adjustment = max(
        -10,
        min(
            10,
            strength_adjustment
        )
    )


    probability += strength_adjustment


    # ========================================================
    # FINAL PROBABILITY
    # ========================================================

    probability = max(
        0,
        min(
            100,
            probability
        )
    )

    probability = round(
        probability,
        2
    )

    loss_probability = round(
        100 - probability,
        2
    )


    # ========================================================
    # SITUATION DESCRIPTION
    # ========================================================

    if probability >= 75:
        situation = "Strong winning position"

    elif probability >= 55:
        situation = "Batting team has the advantage"

    elif probability >= 45:
        situation = "Match is evenly balanced"

    elif probability >= 25:
        situation = "Batting team under pressure"

    else:
        situation = "Very difficult chase"


    # ========================================================
    # RESPONSE
    # ========================================================

    return {
        "batting_team": batting_team,
        "bowling_team": bowling_team,

        "target": target,
        "current_score": current_score,

        "runs_required": runs_required,

        "overs_remaining": overs_remaining,
        "balls_remaining": balls_remaining,

        "wickets_in_hand": wickets_in_hand,

        "required_run_rate": round(
            required_run_rate,
            2
        ),

        "batting_team_historical_win_rate": round(
            batting_win_rate,
            2
        ),

        "bowling_team_historical_win_rate": round(
            bowling_win_rate,
            2
        ),

        "team_strength_adjustment": round(
            strength_adjustment,
            2
        ),

        "win_probability": probability,

        "loss_probability": loss_probability,

        "situation": situation,

        "model_version":
            "CricVision What-If v1.1"
    }