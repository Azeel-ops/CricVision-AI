import json
from collections import defaultdict
from pathlib import Path

from sqlalchemy import text

from database import engine


BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"

json_files = list(DATASET_FOLDER.glob("*.json"))

print(f"Found {len(json_files)} match files.")
print("Building venue statistics...")


venue_data = defaultdict(
    lambda: {
        "matches": 0,
        "first_innings_total": 0,
        "first_innings_count": 0,
        "highest_total": 0,
        "lowest_total": None,
        "teams": set(),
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

    if match_type not in ["T20", "IT20"]:
        continue

    venue = info.get("venue")

    if not venue:
        continue

    venue_data[venue]["matches"] += 1

    for team in info.get("teams", []):
        venue_data[venue]["teams"].add(team)

    innings_list = match.get("innings", [])

    if innings_list:
        first_innings_runs = 0

        for over in innings_list[0].get("overs", []):
            for delivery in over.get("deliveries", []):
                first_innings_runs += (
                    delivery.get("runs", {}).get("total", 0)
                )

        venue_data[venue]["first_innings_total"] += first_innings_runs
        venue_data[venue]["first_innings_count"] += 1

        venue_data[venue]["highest_total"] = max(
            venue_data[venue]["highest_total"],
            first_innings_runs
        )

        if venue_data[venue]["lowest_total"] is None:
            venue_data[venue]["lowest_total"] = first_innings_runs
        else:
            venue_data[venue]["lowest_total"] = min(
                venue_data[venue]["lowest_total"],
                first_innings_runs
            )

    if index % 1000 == 0:
        print(f"Processed {index}/{len(json_files)} matches...")


print("Finished reading match files.")
print(f"Venues calculated: {len(venue_data)}")


venue_rows = []

for venue_name, stats in venue_data.items():
    average_first_innings_score = (
        round(
            stats["first_innings_total"] / stats["first_innings_count"],
            2
        )
        if stats["first_innings_count"] > 0
        else 0
    )

    venue_rows.append(
        {
            "venue_name": venue_name,
            "matches": stats["matches"],
            "average_first_innings_score": average_first_innings_score,
            "highest_total": stats["highest_total"],
            "lowest_total": (
                stats["lowest_total"]
                if stats["lowest_total"] is not None
                else 0
            ),
            "teams_played": len(stats["teams"]),
        }
    )


print("Saving venue statistics to PostgreSQL...")


with engine.begin() as connection:
    connection.execute(
        text("DELETE FROM venue_stats")
    )

    connection.execute(
        text(
            """
            INSERT INTO venue_stats (
                venue_name,
                matches,
                average_first_innings_score,
                highest_total,
                lowest_total,
                teams_played
            )
            VALUES (
                :venue_name,
                :matches,
                :average_first_innings_score,
                :highest_total,
                :lowest_total,
                :teams_played
            )
            ON CONFLICT (venue_name)
            DO UPDATE SET
                matches = EXCLUDED.matches,
                average_first_innings_score =
                    EXCLUDED.average_first_innings_score,
                highest_total = EXCLUDED.highest_total,
                lowest_total = EXCLUDED.lowest_total,
                teams_played = EXCLUDED.teams_played
            """
        ),
        venue_rows
    )


print("Venue statistics build completed successfully!")
print(f"Venue rows stored: {len(venue_rows)}")