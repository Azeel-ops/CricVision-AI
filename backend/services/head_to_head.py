from utils.match_loader import load_all_matches

matches = load_all_matches(limit=100)

team1 = input("Enter Team 1: ")
team2 = input("Enter Team 2: ")

total_matches = 0
team1_wins = 0
team2_wins = 0
no_result = 0

for match in matches:
    teams = match["info"].get("teams", [])

    if team1 in teams and team2 in teams:
        total_matches += 1

        winner = match["info"].get("outcome", {}).get("winner")

        if winner == team1:
            team1_wins += 1
        elif winner == team2:
            team2_wins += 1
        else:
            no_result += 1

print(f"{team1} vs {team2}")
print("Total Matches :", total_matches)
print(f"{team1} Wins :", team1_wins)
print(f"{team2} Wins :", team2_wins)
print("No Result :", no_result)