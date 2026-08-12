import json
from collections import defaultdict
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

json_files = list(DATASET_FOLDER.glob("*.json"))

print(f"Found {len(json_files)} match files.")
print("Building men's overall T20 bowling statistics...")


bowling_stats = defaultdict(
    lambda: {
        "matches": 0,
        "balls_bowled": 0,
        "runs_conceded": 0,
        "wickets": 0,
    }
)


for index, file_path in enumerate(json_files, start=1):

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            match = json.load(file)

    except Exception as error:
        print(f"Skipped {file_path.name}: {error}")
        continue


    info = match.get("info", {})

    match_type = info.get("match_type")
    gender = info.get("gender")


    # ========================================================
    # ONLY MEN'S T20 MATCHES
    # Includes international + franchise + domestic
    # ========================================================

    if (
        match_type not in ["T20", "IT20"]
        or gender != "male"
    ):
        continue


    bowlers_in_match = set()


    for innings in match.get("innings", []):

        for over in innings.get("overs", []):

            for delivery in over.get("deliveries", []):

                bowler = delivery.get("bowler")

                if not bowler:
                    continue


                bowlers_in_match.add(bowler)

                extras = delivery.get("extras", {})
                runs = delivery.get("runs", {})


                # --------------------------------------------
                # RUNS CONCEDED
                # --------------------------------------------

                total_runs = runs.get("total", 0)

                penalty_runs = extras.get(
                    "penalty",
                    0
                )

                runs_conceded = (
                    total_runs - penalty_runs
                )

                bowling_stats[bowler][
                    "runs_conceded"
                ] += runs_conceded


                # --------------------------------------------
                # LEGAL BALL
                # --------------------------------------------

                if (
                    "wides" not in extras
                    and "noballs" not in extras
                ):
                    bowling_stats[bowler][
                        "balls_bowled"
                    ] += 1


                # --------------------------------------------
                # WICKETS
                # --------------------------------------------

                for wicket in delivery.get(
                    "wickets",
                    []
                ):

                    dismissal_kind = wicket.get(
                        "kind",
                        ""
                    )

                    non_bowler_wickets = {
                        "run out",
                        "retired hurt",
                        "retired out",
                        "obstructing the field",
                    }

                    if (
                        dismissal_kind
                        not in non_bowler_wickets
                    ):
                        bowling_stats[bowler][
                            "wickets"
                        ] += 1


    for bowler in bowlers_in_match:

        bowling_stats[bowler][
            "matches"
        ] += 1


    if index % 1000 == 0:
        print(
            f"Processed {index}/{len(json_files)} matches..."
        )


print("Finished reading match files.")

print(
    "Bowlers calculated:",
    len(bowling_stats)
)


# ============================================================
# PREPARE DATABASE ROWS
# ============================================================

rows = []


for player_name, stats in bowling_stats.items():

    balls = stats["balls_bowled"]
    runs = stats["runs_conceded"]
    wickets = stats["wickets"]


    economy_rate = (
        round(
            runs / (balls / 6),
            2
        )
        if balls > 0
        else 0
    )


    bowling_average = (
        round(
            runs / wickets,
            2
        )
        if wickets > 0
        else 0
    )


    bowling_strike_rate = (
        round(
            balls / wickets,
            2
        )
        if wickets > 0
        else 0
    )


    rows.append(
        {
            "player_name": player_name,
            "matches": stats["matches"],
            "balls_bowled": balls,
            "runs_conceded": runs,
            "wickets": wickets,
            "economy_rate": economy_rate,
            "bowling_average": bowling_average,
            "bowling_strike_rate": bowling_strike_rate,
        }
    )


# ============================================================
# SAVE TO POSTGRESQL
# ============================================================

print(
    "Saving men's overall T20 bowling statistics..."
)


with engine.begin() as connection:

    connection.execute(
        text(
            """
            CREATE TABLE IF NOT EXISTS player_bowling_stats_t20 (

                id SERIAL PRIMARY KEY,

                player_name VARCHAR(150)
                    UNIQUE NOT NULL,

                matches INTEGER DEFAULT 0,

                balls_bowled INTEGER DEFAULT 0,

                runs_conceded INTEGER DEFAULT 0,

                wickets INTEGER DEFAULT 0,

                economy_rate NUMERIC(10,2)
                    DEFAULT 0,

                bowling_average NUMERIC(10,2)
                    DEFAULT 0,

                bowling_strike_rate NUMERIC(10,2)
                    DEFAULT 0
            )
            """
        )
    )


    connection.execute(
        text(
            """
            DELETE FROM player_bowling_stats_t20
            """
        )
    )


    if rows:

        connection.execute(
            text(
                """
                INSERT INTO player_bowling_stats_t20 (
                    player_name,
                    matches,
                    balls_bowled,
                    runs_conceded,
                    wickets,
                    economy_rate,
                    bowling_average,
                    bowling_strike_rate
                )
                VALUES (
                    :player_name,
                    :matches,
                    :balls_bowled,
                    :runs_conceded,
                    :wickets,
                    :economy_rate,
                    :bowling_average,
                    :bowling_strike_rate
                )
                """
            ),
            rows
        )


print(
    "Men's overall T20 bowling statistics "
    "build completed successfully!"
)

print(
    "Bowling rows stored:",
    len(rows)
)