import os
import json

DATASET_FOLDER = "../datasets/cricksheet"


def load_all_matches(limit=None):
    matches = []

    files = [
        file
        for file in os.listdir(DATASET_FOLDER)
        if file.endswith(".json")
    ]

    if limit is not None:
        files = files[:limit]

    for file in files:
        file_path = os.path.join(DATASET_FOLDER, file)

        with open(file_path, "r", encoding="utf-8") as f:
            matches.append(json.load(f))

    return matches