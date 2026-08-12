from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from database import engine


router = APIRouter()


# ============================================================
# HELPER - FIND PLAYER NAME
# ============================================================

def find_player(question):

    q = question.lower()

    with engine.connect() as connection:

        players = connection.execute(
            text("""
                SELECT player_name
                FROM player_stats

                UNION

                SELECT player_name
                FROM player_stats_t20i
            """)
        ).scalars().all()

    players = sorted(
        [
            player
            for player in players
            if player
        ],
        key=len,
        reverse=True
    )

    for player in players:

        if player.lower() in q:
            return player

    return None


# ============================================================
# HELPER - FIND MULTIPLE PLAYERS
# ============================================================

def find_players(question):

    q = question.lower()

    with engine.connect() as connection:

        players = connection.execute(
            text("""
                SELECT player_name
                FROM player_stats

                UNION

                SELECT player_name
                FROM player_stats_t20i
            """)
        ).scalars().all()

    players = sorted(
        [
            player
            for player in players
            if player
        ],
        key=len,
        reverse=True
    )

    found = []

    for player in players:

        if player.lower() in q:
            found.append(player)

    return list(dict.fromkeys(found))


# ============================================================
# HELPER - FIND TEAMS
# ============================================================

def find_teams(question):

    q = question.lower()

    with engine.connect() as connection:

        teams = connection.execute(
            text("""
                SELECT DISTINCT team1 AS team
                FROM matches

                UNION

                SELECT DISTINCT team2 AS team
                FROM matches
            """)
        ).scalars().all()

    found = []

    for team in teams:

        if team and team.lower() in q:
            found.append(team)

    found = sorted(
        list(set(found)),
        key=len,
        reverse=True
    )

    return found


# ============================================================
# AI CHAT
# ============================================================

@router.get("/ai/chat")
def ai_chat(question: str):

    question = question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    q = question.lower()


    # ========================================================
    # PLAYER COMPARISON
    # ========================================================

    if "compare" in q:

        found_players = find_players(question)

        if len(found_players) >= 2:

            player1 = found_players[0]
            player2 = found_players[1]

            with engine.connect() as connection:

                stats = connection.execute(
                    text("""
                        SELECT
                            player_name,
                            matches,
                            runs,
                            highest_score,
                            batting_average,
                            strike_rate

                        FROM player_stats

                        WHERE player_name IN (
                            :player1,
                            :player2
                        )
                    """),
                    {
                        "player1": player1,
                        "player2": player2
                    }
                ).mappings().all()

            if len(stats) >= 2:

                data = {
                    row["player_name"]: row
                    for row in stats
                }

                s1 = data.get(player1)
                s2 = data.get(player2)

                if s1 and s2:

                    better_average = (
                        player1
                        if float(s1["batting_average"]) >
                        float(s2["batting_average"])
                        else player2
                    )

                    better_sr = (
                        player1
                        if float(s1["strike_rate"]) >
                        float(s2["strike_rate"])
                        else player2
                    )

                    more_runs = (
                        player1
                        if int(s1["runs"]) >
                        int(s2["runs"])
                        else player2
                    )

                    return {
                        "question": question,

                        "answer": (
                            f"{more_runs} has more runs. "
                            f"{better_average} has the better batting average. "
                            f"{better_sr} has the better strike rate."
                        ),

                        "data": {
                            player1: {
                                "matches": s1["matches"],
                                "runs": s1["runs"],
                                "highest_score": s1["highest_score"],
                                "batting_average": float(
                                    s1["batting_average"]
                                ),
                                "strike_rate": float(
                                    s1["strike_rate"]
                                )
                            },

                            player2: {
                                "matches": s2["matches"],
                                "runs": s2["runs"],
                                "highest_score": s2["highest_score"],
                                "batting_average": float(
                                    s2["batting_average"]
                                ),
                                "strike_rate": float(
                                    s2["strike_rate"]
                                )
                            }
                        },

                        "source":
                            "CricVision real cricket database"
                    }


    # ========================================================
    # PLAYER STATISTICS
    # ========================================================

    player_name = find_player(question)

    if player_name:

        use_t20i = (
            "t20i" in q
            or "international" in q
        )

        if use_t20i:

            batting_table = "player_stats_t20i"
            bowling_table = "player_bowling_stats_t20i"

            scope = "Men's T20 International"

        else:

            batting_table = "player_stats"
            bowling_table = "player_bowling_stats_t20"

            scope = "Men's Overall T20"


        with engine.connect() as connection:

            batting = connection.execute(
                text(f"""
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

                    FROM {batting_table}

                    WHERE player_name = :player
                """),
                {
                    "player": player_name
                }
            ).mappings().first()


            bowling = connection.execute(
                text(f"""
                    SELECT
                        matches,
                        balls_bowled,
                        runs_conceded,
                        wickets,
                        economy_rate,
                        bowling_average,
                        bowling_strike_rate

                    FROM {bowling_table}

                    WHERE player_name = :player
                """),
                {
                    "player": player_name
                }
            ).mappings().first()


        if batting:

            batting_average = float(
                batting["batting_average"] or 0
            )

            strike_rate = float(
                batting["strike_rate"] or 0
            )


            if (
                "how many runs" in q
                or "runs scored" in q
            ):

                answer = (
                    f"{player_name} has scored "
                    f"{batting['runs']} runs in "
                    f"{batting['matches']} matches "
                    f"in CricVision's {scope} dataset."
                )


            elif "strike rate" in q:

                answer = (
                    f"{player_name}'s strike rate is "
                    f"{strike_rate:.2f} in CricVision's "
                    f"{scope} dataset."
                )


            elif "average" in q:

                answer = (
                    f"{player_name}'s batting average is "
                    f"{batting_average:.2f} in CricVision's "
                    f"{scope} dataset."
                )


            elif (
                "wicket" in q
                or "bowling" in q
                or "economy" in q
            ):

                if bowling:

                    economy = float(
                        bowling["economy_rate"] or 0
                    )

                    answer = (
                        f"{player_name} has taken "
                        f"{bowling['wickets']} wickets with "
                        f"an economy rate of {economy:.2f} "
                        f"in CricVision's {scope} dataset."
                    )

                else:

                    answer = (
                        f"No significant bowling statistics "
                        f"were found for {player_name}."
                    )


            else:

                answer = (
                    f"{player_name} has played "
                    f"{batting['matches']} matches, scored "
                    f"{batting['runs']} runs, has a highest "
                    f"score of {batting['highest_score']}, "
                    f"a batting average of "
                    f"{batting_average:.2f}, and a strike "
                    f"rate of {strike_rate:.2f}."
                )


            response_data = {
                "player_name":
                    player_name,

                "scope":
                    scope,

                "matches":
                    batting["matches"],

                "innings":
                    batting["innings"],

                "runs":
                    batting["runs"],

                "highest_score":
                    batting["highest_score"],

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

                "fours":
                    batting["fours"],

                "sixes":
                    batting["sixes"],

                "fifties":
                    batting["fifties"],

                "hundreds":
                    batting["hundreds"],

                "ducks":
                    batting["ducks"],
            }


            if bowling:

                response_data["bowling"] = {
                    "wickets":
                        bowling["wickets"],

                    "economy_rate":
                        float(
                            bowling[
                                "economy_rate"
                            ] or 0
                        ),

                    "bowling_average":
                        float(
                            bowling[
                                "bowling_average"
                            ] or 0
                        ),

                    "bowling_strike_rate":
                        float(
                            bowling[
                                "bowling_strike_rate"
                            ] or 0
                        )
                }


            return {
                "question":
                    question,

                "answer":
                    answer,

                "data":
                    response_data,

                "source":
                    "CricVision real cricket database"
            }


    # ========================================================
    # HEAD-TO-HEAD
    # ========================================================

    if (
        "head to head" in q
        or "head-to-head" in q
        or "h2h" in q
    ):

        found_teams = find_teams(question)


        if len(found_teams) >= 2:

            team1 = found_teams[0]
            team2 = found_teams[1]


            with engine.connect() as connection:

                h2h = connection.execute(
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
                                OR winner NOT IN (
                                    :team1,
                                    :team2
                                )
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


            return {
                "question":
                    question,

                "answer": (
                    f"{team1} and {team2} have played "
                    f"{h2h['total_matches']} men's T20 "
                    f"matches in the CricVision dataset. "
                    f"{team1} won {h2h['team1_wins']}, "
                    f"{team2} won {h2h['team2_wins']}, "
                    f"with {h2h['no_result']} no-results."
                ),

                "data": {
                    "team1":
                        team1,

                    "team2":
                        team2,

                    "total_matches":
                        h2h["total_matches"],

                    "team1_wins":
                        h2h["team1_wins"],

                    "team2_wins":
                        h2h["team2_wins"],

                    "no_result":
                        h2h["no_result"]
                },

                "source":
                    "CricVision real cricket database"
            }


    # ========================================================
    # TEAM STRENGTH
    # ========================================================

    if (
        "stronger" in q
        or "better team" in q
        or "which team is better" in q
    ):

        found_teams = find_teams(question)


        if len(found_teams) >= 2:

            team1 = found_teams[0]
            team2 = found_teams[1]


            with engine.connect() as connection:

                def get_team_stats(team_name):

                    return connection.execute(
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
                            "team": team_name
                        }
                    ).mappings().one()


                stats1 = get_team_stats(team1)
                stats2 = get_team_stats(team2)


            win_rate1 = (
                stats1["wins"]
                / stats1["matches"]
                * 100
                if stats1["matches"] > 0
                else 0
            )


            win_rate2 = (
                stats2["wins"]
                / stats2["matches"]
                * 100
                if stats2["matches"] > 0
                else 0
            )


            if win_rate1 > win_rate2:
                stronger = team1

            elif win_rate2 > win_rate1:
                stronger = team2

            else:
                stronger = "Both teams are equal"


            return {
                "question":
                    question,

                "answer": (
                    f"{stronger} has the stronger historical "
                    f"men's T20 record in the CricVision "
                    f"dataset."
                ),

                "data": {
                    team1: {
                        "matches":
                            stats1["matches"],

                        "wins":
                            stats1["wins"],

                        "win_rate":
                            round(
                                win_rate1,
                                2
                            )
                    },

                    team2: {
                        "matches":
                            stats2["matches"],

                        "wins":
                            stats2["wins"],

                        "win_rate":
                            round(
                                win_rate2,
                                2
                            )
                    }
                },

                "source":
                    "CricVision real cricket database"
            }


    # ========================================================
    # FALLBACK
    # ========================================================

    return {
        "question":
            question,

        "answer": (
            "I couldn't understand that question yet. "
            "Try asking about player statistics, player "
            "comparison, team strength or head-to-head records."
        ),

        "examples": [
            "Show me the stats of MS Dhoni",
            "What is MS Dhoni strike rate?",
            "How many wickets has Jasprit Bumrah taken?",
            "Compare MS Dhoni and V Kohli",
            "Show India vs Australia head-to-head",
            "Which team is stronger, India or Australia?"
        ],

        "source":
            "CricVision AI Chat v1.2"
    }