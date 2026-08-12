import json
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

json_files = list(DATASET_FOLDER.glob("*.json"))

print(f"Found {len(json_files)} match files.")
print("Building men's international T20 player-team mapping...")


player_team_pairs = set()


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
    gender = info.get("gender")


    # ========================================================
    # ONLY MEN'S INTERNATIONAL T20 MATCHES
    # ========================================================

    if (
        match_type not in ["T20", "IT20"]
        or team_type != "international"
        or gender != "male"
    ):
        continue


    players = info.get("players", {})

    if not isinstance(players, dict):
        continue


    # ========================================================
    # STORE PLAYER -> TEAM MAPPING
    # ========================================================

    for team_name, team_players in players.items():

        for player_name in team_players:

            player_team_pairs.add(
                (
                    player_name,
                    team_name
                )
            )


    if index % 1000 == 0:
        print(
            f"Processed {index}/{len(json_files)} matches..."
        )


print(
    f"Player-team mappings calculated: "
    f"{len(player_team_pairs)}"
)


# ============================================================
# PREPARE DATABASE ROWS
# ============================================================

rows = [
    {
        "player_name": player_name,
        "team_name": team_name
    }
    for player_name, team_name
    in player_team_pairs
]


# ============================================================
# SAVE TO POSTGRESQL
# ============================================================

print("Saving player-team mapping to PostgreSQL...")


with engine.begin() as connection:

    # Remove old mapping first,
    # including previously mixed women's entries
    connection.execute(
        text(
            """
            DELETE FROM player_team_map
            """
        )
    )


    if rows:

        connection.execute(
            text(
                """
                INSERT INTO player_team_map (
                    player_name,
                    team_name
                )
                VALUES (
                    :player_name,
                    :team_name
                )
                ON CONFLICT (
                    player_name,
                    team_name
                )
                DO NOTHING
                """
            ),
            rows
        )


print(
    "Men's international T20 player-team mapping "
    "build completed successfully!"
)

print(
    "Mappings stored:",
    len(rows)
)