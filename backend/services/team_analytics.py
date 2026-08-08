from utils.match_loader import load_all_matches

matches = load_all_matches(limit=100)

team_matches = {}

for match in matches:

    if "teams" in match["info"]:

        for team in match["info"]["teams"]:

            if team not in team_matches:
                team_matches[team] = 0

            team_matches[team] += 1

print("Total Teams :", len(team_matches))

print("\nMatches Played:\n")

for team in sorted(team_matches):

    print(f"{team} : {team_matches[team]}")