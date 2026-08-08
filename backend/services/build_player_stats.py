import json
from collections import defaultdict
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

json_files = list(DATASET_FOLDER.glob("*.json"))

print(f"Found {len(json_files)} match files.")
print("Building T20 Overall and T20 International player statistics...")


def create_stats_store():
    return defaultdict(
        lambda: {
            "matches": 0,
            "innings": 0,
            "runs": 0,
            "balls_faced": 0,
            "highest_score": 0,
            "fours": 0,
            "sixes": 0,
            "fifties": 0,
            "hundreds": 0,
            "ducks": 0,
            "dismissals": 0,
        }
    )


overall_stats = create_stats_store()
t20i_stats = create_stats_store()


def process_match(match, stats):
    info = match.get("info", {})

    # ========================================================
    # MATCH APPEARANCES
    # ========================================================

    players_in_match = set()

    info_players = info.get("players", {})

    if isinstance(info_players, dict):
        for team_players in info_players.values():
            for player in team_players:
                players_in_match.add(player)

    # Fallback for files where info.players is unavailable
    if not players_in_match:
        for innings in match.get("innings", []):
            for over in innings.get("overs", []):
                for delivery in over.get("deliveries", []):

                    batter = delivery.get("batter")
                    non_striker = delivery.get("non_striker")
                    bowler = delivery.get("bowler")

                    if batter:
                        players_in_match.add(batter)

                    if non_striker:
                        players_in_match.add(non_striker)

                    if bowler:
                        players_in_match.add(bowler)

    for player in players_in_match:
        stats[player]["matches"] += 1

    # ========================================================
    # BATTING INNINGS
    # ========================================================

    for innings in match.get("innings", []):

        innings_player_runs = defaultdict(int)
        innings_balls = defaultdict(int)
        innings_fours = defaultdict(int)
        innings_sixes = defaultdict(int)

        players_who_batted = set()
        dismissed_players = set()

        for over in innings.get("overs", []):

            for delivery in over.get("deliveries", []):

                batter = delivery.get("batter")

                if batter:
                    players_who_batted.add(batter)

                    batter_runs = (
                        delivery
                        .get("runs", {})
                        .get("batter", 0)
                    )

                    innings_player_runs[batter] += batter_runs

                    extras = delivery.get("extras", {})

                    # Wides do not count as balls faced
                    if "wides" not in extras:
                        innings_balls[batter] += 1

                    if batter_runs == 4:
                        innings_fours[batter] += 1

                    if batter_runs == 6:
                        innings_sixes[batter] += 1

                # =================================================
                # DISMISSALS
                # =================================================

                for wicket in delivery.get("wickets", []):

                    player_out = wicket.get("player_out")
                    dismissal_kind = wicket.get("kind", "")

                    non_batter_dismissals = {
                        "retired hurt",
                        "retired not out",
                        "obstructing the field",
                    }

                    if (
                        player_out
                        and dismissal_kind not in non_batter_dismissals
                    ):
                        dismissed_players.add(player_out)

        # =====================================================
        # SAVE INNINGS STATISTICS
        # =====================================================

        for player in players_who_batted:

            player_runs = innings_player_runs[player]

            stats[player]["innings"] += 1
            stats[player]["runs"] += player_runs
            stats[player]["balls_faced"] += innings_balls[player]
            stats[player]["fours"] += innings_fours[player]
            stats[player]["sixes"] += innings_sixes[player]

            stats[player]["highest_score"] = max(
                stats[player]["highest_score"],
                player_runs,
            )

            if player_runs >= 100:
                stats[player]["hundreds"] += 1

            elif player_runs >= 50:
                stats[player]["fifties"] += 1

            if (
                player_runs == 0
                and player in dismissed_players
            ):
                stats[player]["ducks"] += 1

            if player in dismissed_players:
                stats[player]["dismissals"] += 1


# ============================================================
# PROCESS ALL MATCH FILES
# ============================================================

for index, file_path in enumerate(json_files, start=1):

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            match = json.load(file)

    except Exception as error:
        print(f"Skipped {file_path.name}: {error}")
        continue

    info = match.get("info", {})

    match_type = info.get("match_type")
    team_type = info.get("team_type")

    # ========================================================
    # T20 OVERALL
    #
    # Includes:
    # - International T20
    # - Franchise T20
    # - Domestic T20
    # ========================================================

    if match_type in ["T20", "IT20"]:
        process_match(
            match,
            overall_stats,
        )

    # ========================================================
    # T20 INTERNATIONAL
    #
    # Only international-team T20 matches
    # ========================================================

    if (
        match_type in ["T20", "IT20"]
        and team_type == "international"
    ):
        process_match(
            match,
            t20i_stats,
        )

    if index % 1000 == 0:
        print(
            f"Processed {index}/{len(json_files)} matches..."
        )


print("Finished reading match files.")

print(
    "T20 Overall players calculated:",
    len(overall_stats),
)

print(
    "T20 International players calculated:",
    len(t20i_stats),
)


# ============================================================
# PREPARE DATABASE ROWS
# ============================================================

def build_rows(stats):

    rows = []

    for player_name, player_stats in stats.items():

        runs = player_stats["runs"]
        balls = player_stats["balls_faced"]
        dismissals = player_stats["dismissals"]

        batting_average = (
            round(
                runs / dismissals,
                2,
            )
            if dismissals > 0
            else 0
        )

        strike_rate = (
            round(
                (runs / balls) * 100,
                2,
            )
            if balls > 0
            else 0
        )

        rows.append(
            {
                "player_name": player_name,
                "matches": player_stats["matches"],
                "innings": player_stats["innings"],
                "runs": runs,
                "balls_faced": balls,
                "highest_score": player_stats["highest_score"],
                "batting_average": batting_average,
                "strike_rate": strike_rate,
                "fours": player_stats["fours"],
                "sixes": player_stats["sixes"],
                "fifties": player_stats["fifties"],
                "hundreds": player_stats["hundreds"],
                "ducks": player_stats["ducks"],
            }
        )

    return rows


overall_rows = build_rows(overall_stats)
t20i_rows = build_rows(t20i_stats)


# ============================================================
# SAVE TO POSTGRESQL
# ============================================================

print("Saving player statistics to PostgreSQL...")


with engine.begin() as connection:

    # ========================================================
    # CREATE T20 INTERNATIONAL TABLE
    # ========================================================

    connection.execute(
        text(
            """
            CREATE TABLE IF NOT EXISTS player_stats_t20i (
                id SERIAL PRIMARY KEY,

                player_name VARCHAR(150)
                    UNIQUE NOT NULL,

                matches INTEGER DEFAULT 0,

                innings INTEGER DEFAULT 0,

                runs INTEGER DEFAULT 0,

                balls_faced INTEGER DEFAULT 0,

                highest_score INTEGER DEFAULT 0,

                batting_average NUMERIC(10,2)
                    DEFAULT 0,

                strike_rate NUMERIC(10,2)
                    DEFAULT 0,

                fours INTEGER DEFAULT 0,

                sixes INTEGER DEFAULT 0,

                fifties INTEGER DEFAULT 0,

                hundreds INTEGER DEFAULT 0,

                ducks INTEGER DEFAULT 0
            )
            """
        )
    )


    # ========================================================
    # REMOVE OLD PRECALCULATED VALUES
    # ========================================================

    connection.execute(
        text(
            """
            DELETE FROM player_stats
            """
        )
    )

    connection.execute(
        text(
            """
            DELETE FROM player_stats_t20i
            """
        )
    )


    # ========================================================
    # INSERT T20 OVERALL STATISTICS
    # ========================================================

    if overall_rows:

        connection.execute(
            text(
                """
                INSERT INTO player_stats (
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
                )
                VALUES (
                    :player_name,
                    :matches,
                    :innings,
                    :runs,
                    :balls_faced,
                    :highest_score,
                    :batting_average,
                    :strike_rate,
                    :fours,
                    :sixes,
                    :fifties,
                    :hundreds,
                    :ducks
                )
                """
            ),
            overall_rows,
        )


    # ========================================================
    # INSERT T20 INTERNATIONAL STATISTICS
    # ========================================================

    if t20i_rows:

        connection.execute(
            text(
                """
                INSERT INTO player_stats_t20i (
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
                )
                VALUES (
                    :player_name,
                    :matches,
                    :innings,
                    :runs,
                    :balls_faced,
                    :highest_score,
                    :batting_average,
                    :strike_rate,
                    :fours,
                    :sixes,
                    :fifties,
                    :hundreds,
                    :ducks
                )
                """
            ),
            t20i_rows,
        )


print(
    "Player statistics build completed successfully!"
)

print(
    "T20 Overall player rows stored:",
    len(overall_rows),
)

print(
    "T20 International player rows stored:",
    len(t20i_rows),
)