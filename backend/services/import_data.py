import json
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

# Load ALL JSON match files
json_files = list(DATASET_FOLDER.glob("*.json"))


team_names = set()
player_names = set()
venue_names = set()
match_records = []


for file_path in json_files:

    with open(file_path, "r", encoding="utf-8") as file:
        match = json.load(file)

    info = match.get("info", {})

    # -----------------------------
    # MATCH GENDER
    # -----------------------------

    gender = info.get("gender")


    # -----------------------------
    # TEAMS
    # -----------------------------

    teams = info.get("teams", [])

    for team in teams:
        team_names.add(team)


    # -----------------------------
    # PLAYERS
    # -----------------------------

    people = info.get("registry", {}).get("people", {})

    for player in people:
        player_names.add(player)


    # -----------------------------
    # VENUE
    # -----------------------------

    venue = info.get("venue")

    if venue:
        venue_names.add(venue)


    # -----------------------------
    # MATCH DATE
    # -----------------------------

    dates = info.get("dates", [])

    match_date = dates[0] if dates else None


    # -----------------------------
    # MATCH OUTCOME
    # -----------------------------

    outcome = info.get("outcome", {})

    winner = outcome.get("winner")


    # -----------------------------
    # TOSS
    # -----------------------------

    toss = info.get("toss", {})

    toss_winner = toss.get("winner")
    toss_decision = toss.get("decision")


    # -----------------------------
    # MATCH TYPE
    # -----------------------------

    match_type = info.get("match_type")


    # -----------------------------
    # TEAM 1 / TEAM 2
    # -----------------------------

    team1 = teams[0] if len(teams) > 0 else None
    team2 = teams[1] if len(teams) > 1 else None


    # -----------------------------
    # STORE MATCH RECORD
    # -----------------------------

    match_records.append(
        {
            "match_date": match_date,
            "venue_name": venue,
            "team1": team1,
            "team2": team2,
            "winner": winner,
            "toss_winner": toss_winner,
            "toss_decision": toss_decision,
            "match_type": match_type,
            "source_file": file_path.name,
            "gender": gender,
        }
    )


# ============================================================
# SAVE DATA TO POSTGRESQL
# ============================================================

with engine.begin() as connection:

    # -----------------------------
    # TEAMS
    # -----------------------------

    for team in team_names:

        connection.execute(
            text(
                """
                INSERT INTO teams (team_name)
                VALUES (:team_name)
                ON CONFLICT (team_name) DO NOTHING
                """
            ),
            {
                "team_name": team
            },
        )


    # -----------------------------
    # PLAYERS
    # -----------------------------

    for player in player_names:

        connection.execute(
            text(
                """
                INSERT INTO players (player_name)
                VALUES (:player_name)
                ON CONFLICT (player_name) DO NOTHING
                """
            ),
            {
                "player_name": player
            },
        )


    # -----------------------------
    # VENUES
    # -----------------------------

    for venue in venue_names:

        connection.execute(
            text(
                """
                INSERT INTO venues (venue_name)
                VALUES (:venue_name)
                ON CONFLICT (venue_name) DO NOTHING
                """
            ),
            {
                "venue_name": venue
            },
        )


    # -----------------------------
    # MATCHES
    # -----------------------------

    for record in match_records:

        connection.execute(
            text(
                """
                INSERT INTO matches (
                    match_date,
                    venue_name,
                    team1,
                    team2,
                    winner,
                    toss_winner,
                    toss_decision,
                    match_type,
                    source_file,
                    gender
                )
                VALUES (
                    :match_date,
                    :venue_name,
                    :team1,
                    :team2,
                    :winner,
                    :toss_winner,
                    :toss_decision,
                    :match_type,
                    :source_file,
                    :gender
                )
                ON CONFLICT (source_file)
                DO UPDATE SET
                    gender = EXCLUDED.gender
                """
            ),
            record,
        )


# ============================================================
# COMPLETE
# ============================================================

print("Import completed successfully!")
print("Teams imported:", len(team_names))
print("Players imported:", len(player_names))
print("Venues imported:", len(venue_names))
print("Matches processed:", len(match_records))