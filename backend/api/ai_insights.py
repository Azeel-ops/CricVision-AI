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
@router.get("/ai/fantasy-xi")
def fantasy_xi(team1: str, team2: str):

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


    # ========================================================
    # DETECT INTERNATIONAL OR FRANCHISE MODE
    # ========================================================

    with engine.connect() as connection:

        international_count = connection.execute(
            text("""
                SELECT COUNT(DISTINCT team_name)
                FROM player_team_map
                WHERE team_name IN (:team1, :team2)
            """),
            {
                "team1": team1,
                "team2": team2
            }
        ).scalar()


    # If BOTH selected teams exist in the men's
    # international mapping, use T20I data.
    if international_count == 2:

        batting_table = "player_stats_t20i"
        bowling_table = "player_bowling_stats_t20i"
        mapping_table = "player_team_map"

        scope = "Men's T20 International"

    else:

        batting_table = "player_stats"
        bowling_table = "player_bowling_stats_t20"
        mapping_table = "player_team_map_t20"

        scope = "Men's Overall T20 / Franchise"


    # ========================================================
    # LOAD PLAYERS FROM ONLY THE TWO SELECTED TEAMS
    # ========================================================

    with engine.connect() as connection:

        players = connection.execute(
            text(f"""
                SELECT
                    ps.player_name,
                    ptm.team_name,

                    ps.matches,
                    ps.runs,
                    ps.batting_average,
                    ps.strike_rate,
                    ps.fifties,
                    ps.hundreds,
                    ps.sixes,

                    COALESCE(bs.wickets, 0)
                        AS wickets,

                    COALESCE(bs.economy_rate, 0)
                        AS economy_rate,

                    COALESCE(bs.bowling_average, 0)
                        AS bowling_average,

                    COALESCE(bs.bowling_strike_rate, 0)
                        AS bowling_strike_rate

                FROM {batting_table} ps

                JOIN {mapping_table} ptm
                    ON ps.player_name = ptm.player_name

                LEFT JOIN {bowling_table} bs
                    ON ps.player_name = bs.player_name

                WHERE ptm.team_name IN (:team1, :team2)

                AND ps.matches >= 5
            """),
            {
                "team1": team1,
                "team2": team2
            }
        ).mappings().all()


    if not players:
        raise HTTPException(
            status_code=404,
            detail=(
                "No player statistics found "
                "for the selected teams."
            )
        )


    # ========================================================
    # REMOVE DUPLICATE PLAYER ROWS
    # ========================================================

    unique_players = {}

    for player in players:

        player_name = player["player_name"]

        if player_name not in unique_players:
            unique_players[player_name] = player


    players = list(
        unique_players.values()
    )


    # ========================================================
    # CALCULATE PLAYER SCORES
    # ========================================================

    scored_players = []


    for player in players:

        runs = int(
            player["runs"] or 0
        )

        batting_average = float(
            player["batting_average"] or 0
        )

        strike_rate = float(
            player["strike_rate"] or 0
        )

        fifties = int(
            player["fifties"] or 0
        )

        hundreds = int(
            player["hundreds"] or 0
        )

        sixes = int(
            player["sixes"] or 0
        )

        wickets = int(
            player["wickets"] or 0
        )

        economy_rate = float(
            player["economy_rate"] or 0
        )

        bowling_average = float(
            player["bowling_average"] or 0
        )


        # ====================================================
        # BATTING SCORE
        # ====================================================

        batting_score = (
            runs * 0.25
            + batting_average * 5
            + strike_rate * 1.5
            + fifties * 15
            + hundreds * 35
            + sixes * 2
        )


        # ====================================================
        # BOWLING SCORE
        # ====================================================

        if wickets > 0:

            bowling_score = (
                wickets * 8
                + max(
                    0,
                    10 - economy_rate
                ) * 25
                + max(
                    0,
                    35 - bowling_average
                ) * 5
            )

        else:

            bowling_score = 0


        # ====================================================
        # ROLE CLASSIFICATION
        # ====================================================

        if (
            wickets >= 30
            and runs >= 500
        ):
            role = "All-Rounder"

        elif wickets >= 30:
            role = "Bowler"

        else:
            role = "Batter"


        # ====================================================
        # FINAL FANTASY SCORE
        # ====================================================

        if role == "All-Rounder":

            fantasy_score = (
                batting_score * 0.55
                + bowling_score * 0.45
            )

        elif role == "Bowler":

            fantasy_score = (
                batting_score * 0.15
                + bowling_score * 0.85
            )

        else:

            fantasy_score = batting_score


        scored_players.append(
            {
                "player_name":
                    player["player_name"],

                "team_name":
                    player["team_name"],

                "role":
                    role,

                "matches":
                    player["matches"],

                "runs":
                    runs,

                "batting_average":
                    round(
                        batting_average,
                        2
                    ),

                "strike_rate":
                    round(
                        strike_rate,
                        2
                    ),

                "wickets":
                    wickets,

                "economy_rate":
                    round(
                        economy_rate,
                        2
                    ),

                "bowling_average":
                    round(
                        bowling_average,
                        2
                    ),

                "fantasy_score":
                    round(
                        fantasy_score,
                        2
                    )
            }
        )


    # ========================================================
    # SEPARATE PLAYERS BY ROLE
    # ========================================================

    batters = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "Batter"
        ],
        key=lambda player:
            player["fantasy_score"],
        reverse=True
    )


    all_rounders = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "All-Rounder"
        ],
        key=lambda player:
            player["fantasy_score"],
        reverse=True
    )


    bowlers = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "Bowler"
        ],
        key=lambda player:
            player["fantasy_score"],
        reverse=True
    )


    # ========================================================
    # BUILD BALANCED XI
    # ========================================================

    selected_xi = []

    # Target structure:
    # 5 batters
    # 2 all-rounders
    # 4 bowlers

    selected_xi.extend(
        batters[:5]
    )

    selected_xi.extend(
        all_rounders[:2]
    )

    selected_xi.extend(
        bowlers[:4]
    )


    # ========================================================
    # FILL EMPTY POSITIONS IF REQUIRED
    # ========================================================

    if len(selected_xi) < 11:

        selected_names = {
            player["player_name"]
            for player in selected_xi
        }

        remaining_players = sorted(
            [
                player
                for player in scored_players
                if player["player_name"]
                not in selected_names
            ],
            key=lambda player:
                player["fantasy_score"],
            reverse=True
        )

        needed = (
            11 - len(selected_xi)
        )

        selected_xi.extend(
            remaining_players[:needed]
        )


    selected_xi = selected_xi[:11]


    # ========================================================
    # COUNTS
    # ========================================================

    team1_count = sum(
        1
        for player in selected_xi
        if player["team_name"] == team1
    )


    team2_count = sum(
        1
        for player in selected_xi
        if player["team_name"] == team2
    )


    batter_count = sum(
        1
        for player in selected_xi
        if player["role"] == "Batter"
    )


    all_rounder_count = sum(
        1
        for player in selected_xi
        if player["role"] == "All-Rounder"
    )


    bowler_count = sum(
        1
        for player in selected_xi
        if player["role"] == "Bowler"
    )


    # ========================================================
    # RESPONSE
    # ========================================================

    return {
        "team1": team1,

        "team2": team2,

        "scope": scope,

        "selection_method":
            "Combined real batting and bowling performance",

        "team1_selected_players":
            team1_count,

        "team2_selected_players":
            team2_count,

        "role_balance": {
            "batters":
                batter_count,

            "all_rounders":
                all_rounder_count,

            "bowlers":
                bowler_count
        },

        "fantasy_xi":
            selected_xi
    }
@router.get("/ai/best-playing-xi")
def best_playing_xi(team: str):

    team = team.strip()

    if not team:
        raise HTTPException(
            status_code=400,
            detail="Please provide a team."
        )

    # ========================================================
    # DETECT INTERNATIONAL OR FRANCHISE MODE
    # ========================================================

    with engine.connect() as connection:

        is_international = connection.execute(
            text("""
                SELECT COUNT(*)
                FROM player_team_map
                WHERE team_name = :team
            """),
            {
                "team": team
            }
        ).scalar()


    if is_international > 0:

        batting_table = "player_stats_t20i"
        bowling_table = "player_bowling_stats_t20i"
        mapping_table = "player_team_map"

        scope = "Men's T20 International"

    else:

        batting_table = "player_stats"
        bowling_table = "player_bowling_stats_t20"
        mapping_table = "player_team_map_t20"

        scope = "Men's Overall T20 / Franchise"


    # ========================================================
    # LOAD TEAM PLAYERS
    # ========================================================

    with engine.connect() as connection:

        players = connection.execute(
            text(f"""
                SELECT
                    ps.player_name,
                    ptm.team_name,

                    ps.matches,
                    ps.runs,
                    ps.batting_average,
                    ps.strike_rate,
                    ps.fifties,
                    ps.hundreds,
                    ps.sixes,

                    COALESCE(bs.wickets, 0)
                        AS wickets,

                    COALESCE(bs.economy_rate, 0)
                        AS economy_rate,

                    COALESCE(bs.bowling_average, 0)
                        AS bowling_average

                FROM {batting_table} ps

                JOIN {mapping_table} ptm
                    ON ps.player_name = ptm.player_name

                LEFT JOIN {bowling_table} bs
                    ON ps.player_name = bs.player_name

                WHERE ptm.team_name = :team

                AND ps.matches >= 5
            """),
            {
                "team": team
            }
        ).mappings().all()


    if not players:
        raise HTTPException(
            status_code=404,
            detail="No player statistics found for this team."
        )


    # ========================================================
    # REMOVE DUPLICATES
    # ========================================================

    unique_players = {}

    for player in players:
        player_name = player["player_name"]

        if player_name not in unique_players:
            unique_players[player_name] = player


    players = list(
        unique_players.values()
    )


    # ========================================================
    # SCORE PLAYERS
    # ========================================================

    scored_players = []


    for player in players:

        runs = int(
            player["runs"] or 0
        )

        batting_average = float(
            player["batting_average"] or 0
        )

        strike_rate = float(
            player["strike_rate"] or 0
        )

        fifties = int(
            player["fifties"] or 0
        )

        hundreds = int(
            player["hundreds"] or 0
        )

        sixes = int(
            player["sixes"] or 0
        )

        wickets = int(
            player["wickets"] or 0
        )

        economy_rate = float(
            player["economy_rate"] or 0
        )

        bowling_average = float(
            player["bowling_average"] or 0
        )


        batting_score = (
            runs * 0.25
            + batting_average * 5
            + strike_rate * 1.5
            + fifties * 15
            + hundreds * 35
            + sixes * 2
        )


        if wickets > 0:

            bowling_score = (
                wickets * 8
                + max(
                    0,
                    10 - economy_rate
                ) * 25
                + max(
                    0,
                    35 - bowling_average
                ) * 5
            )

        else:

            bowling_score = 0


        # ====================================================
        # ROLE CLASSIFICATION
        # ====================================================

        if (
            wickets >= 30
            and runs >= 500
        ):
            role = "All-Rounder"

        elif wickets >= 30:
            role = "Bowler"

        else:
            role = "Batter"


        # ====================================================
        # FINAL BEST-XI SCORE
        # ====================================================

        if role == "All-Rounder":

            best_xi_score = (
                batting_score * 0.55
                + bowling_score * 0.45
            )

        elif role == "Bowler":

            best_xi_score = (
                batting_score * 0.15
                + bowling_score * 0.85
            )

        else:

            best_xi_score = batting_score


        scored_players.append(
            {
                "player_name":
                    player["player_name"],

                "team_name":
                    player["team_name"],

                "role":
                    role,

                "matches":
                    player["matches"],

                "runs":
                    runs,

                "batting_average":
                    round(
                        batting_average,
                        2
                    ),

                "strike_rate":
                    round(
                        strike_rate,
                        2
                    ),

                "wickets":
                    wickets,

                "economy_rate":
                    round(
                        economy_rate,
                        2
                    ),

                "bowling_average":
                    round(
                        bowling_average,
                        2
                    ),

                "best_xi_score":
                    round(
                        best_xi_score,
                        2
                    )
            }
        )


    # ========================================================
    # ROLE GROUPS
    # ========================================================

    batters = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "Batter"
        ],
        key=lambda player:
            player["best_xi_score"],
        reverse=True
    )


    all_rounders = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "All-Rounder"
        ],
        key=lambda player:
            player["best_xi_score"],
        reverse=True
    )


    bowlers = sorted(
        [
            player
            for player in scored_players
            if player["role"] == "Bowler"
        ],
        key=lambda player:
            player["best_xi_score"],
        reverse=True
    )


    # ========================================================
    # BUILD BALANCED XI
    # ========================================================

    selected_xi = []

    selected_xi.extend(
        batters[:5]
    )

    selected_xi.extend(
        all_rounders[:2]
    )

    selected_xi.extend(
        bowlers[:4]
    )


    if len(selected_xi) < 11:

        selected_names = {
            player["player_name"]
            for player in selected_xi
        }

        remaining_players = sorted(
            [
                player
                for player in scored_players
                if player["player_name"]
                not in selected_names
            ],
            key=lambda player:
                player["best_xi_score"],
            reverse=True
        )

        needed = 11 - len(selected_xi)

        selected_xi.extend(
            remaining_players[:needed]
        )


    selected_xi = selected_xi[:11]


    # ========================================================
    # COUNTS
    # ========================================================

    batter_count = sum(
        1
        for player in selected_xi
        if player["role"] == "Batter"
    )

    all_rounder_count = sum(
        1
        for player in selected_xi
        if player["role"] == "All-Rounder"
    )

    bowler_count = sum(
        1
        for player in selected_xi
        if player["role"] == "Bowler"
    )


    return {
        "team": team,

        "scope": scope,

        "selection_method":
            "Best balanced XI from real batting and bowling performance",

        "role_balance": {
            "batters":
                batter_count,

            "all_rounders":
                all_rounder_count,

            "bowlers":
                bowler_count
        },

        "best_playing_xi":
            selected_xi
    }