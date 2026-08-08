from utils.match_loader import load_all_matches

matches = load_all_matches(limit=100)

team_matches = {}
team_wins = {}

for match in matches:
    teams = match["info"].get("teams", [])

    for team in teams:
        team_matches[team] = team_matches.get(team, 0) + 1

    winner = match["info"].get("outcome", {}).get("winner")

    if winner:
        team_wins[winner] = team_wins.get(winner, 0) + 1

print("Team Performance:\n")

for team in sorted(team_matches):
    played = team_matches[team]
    won = team_wins.get(team, 0)
    win_percentage = (won / played) * 100

    print(f"{team} : Played {played}, Won {won}, Win % {win_percentage:.2f}")