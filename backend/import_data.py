import json
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

json_files = list(DATASET_FOLDER.glob("*.json"))[:100]

team_names = set()
player_names = set()
venue_names = set()

for file_path in json_files:
    with open(file_path, "r", encoding="utf-8") as file:
        match = json.load(file)

    info = match.get("info", {})

    for team in info.get("teams", []):
        team_names.add(team)

    people = info.get("registry", {}).get("people", {})

    for player in people:
        player_names.add(player)

    venue = info.get("venue")

    if venue:
        venue_names.add(venue)


with engine.begin() as connection:
    for team in team_names:
        connection.execute(
            text("""
                INSERT INTO teams (team_name)
                VALUES (:team_name)
                ON CONFLICT (team_name) DO NOTHING
            """),
            {"team_name": team}
        )

    for player in player_names:
        connection.execute(
            text("""
                INSERT INTO players (player_name)
                VALUES (:player_name)
                ON CONFLICT (player_name) DO NOTHING
            """),
            {"player_name": player}
        )

    for venue in venue_names:
        connection.execute(
            text("""
                INSERT INTO venues (venue_name)
                VALUES (:venue_name)
                ON CONFLICT (venue_name) DO NOTHING
            """),
            {"venue_name": venue}
        )


print("Import completed successfully!")
print("Teams imported:", len(team_names))
print("Players imported:", len(player_names))
print("Venues imported:", len(venue_names))