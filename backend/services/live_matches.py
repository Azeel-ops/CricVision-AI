import requests

BASE_URL = "https://cricketliveapi.com/api/v1/cricket"


def fetch_matches(endpoint):
    try:
        response = requests.get(
            f"{BASE_URL}/{endpoint}",
            timeout=10
        )

        response.raise_for_status()
        return response.json()

    except Exception as error:
        return {
            "success": False,
            "message": str(error),
            "data": []
        }


def get_live_matches():
    return fetch_matches("matches/live")


def get_recent_matches():
    return fetch_matches("matches/recent")


def get_upcoming_matches():
    return fetch_matches("matches/upcoming")

def get_live_scorecard(match_id, slug):
    return fetch_matches(f"live-scorecard/{match_id}/{slug}")

def get_match_facts(match_id, slug):
    return fetch_matches(f"match-facts/{match_id}/{slug}")