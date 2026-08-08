import json

file_path = "../datasets/cricksheet/63963.json"

with open(file_path, "r", encoding="utf-8") as file:
    match = json.load(file)

print("Date :", match["info"]["dates"][0])
print("Teams :", match["info"]["teams"][0], "vs", match["info"]["teams"][1])
print("Venue :", match["info"]["venue"])

if "outcome" in match["info"]:
    if "winner" in match["info"]["outcome"]:
        print("Winner :", match["info"]["outcome"]["winner"])
    else:
        print("Winner : No Result")