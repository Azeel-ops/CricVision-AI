import os
import time
from pathlib import Path

import requests
from dotenv import load_dotenv


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE = ROOT_DIR / ".env"

load_dotenv(
    dotenv_path=ENV_FILE,
    override=True
)


BIGBALLS_API_KEY = os.getenv("BIGBALLS_API_KEY")
CRICLIVE_API_KEY = os.getenv("CRICLIVE_API_KEY")


BIGBALLS_BASE_URL = "https://api.bigballsdata.com/v1/cricket"
CRICLIVE_BASE_URL = "https://cricketliveapi.com/api/v1"


# ============================================================
# SIMPLE CACHE
# ============================================================

CACHE = {}

CACHE_TTL = 60


def get_cached(key):
    item = CACHE.get(key)

    if not item:
        return None

    if time.time() - item["time"] > CACHE_TTL:
        CACHE.pop(key, None)
        return None

    return item["data"]


def set_cached(key, data):
    CACHE[key] = {
        "time": time.time(),
        "data": data
    }


# ============================================================
# BIG BALLS REQUEST
# ============================================================

def fetch_bigballs(endpoint):

    if not BIGBALLS_API_KEY:
        return {
            "success": False,
            "message": "BIGBALLS_API_KEY not found",
            "data": []
        }

    try:

        headers = {
            "Authorization": f"Bearer {BIGBALLS_API_KEY}"
        }

        response = requests.get(
            f"{BIGBALLS_BASE_URL}/{endpoint}",
            headers=headers,
            timeout=20
        )

        response.raise_for_status()

        result = response.json()

        return {
            "success": True,
            "message": "Big Balls data fetched successfully",
            "data": result
        }

    except Exception as error:

        return {
            "success": False,
            "message": str(error),
            "data": []
        }


# ============================================================
# CRICLIVE REQUEST
# ============================================================

def fetch_criclive(endpoint):

    if not CRICLIVE_API_KEY:
        return {
            "success": False,
            "message": "CRICLIVE_API_KEY not found",
            "data": []
        }

    try:

        headers = {
            "Authorization": f"Bearer {CRICLIVE_API_KEY}"
        }

        response = requests.get(
            f"{CRICLIVE_BASE_URL}/{endpoint}",
            headers=headers,
            timeout=20
        )

        response.raise_for_status()

        result = response.json()

        return {
            "success": True,
            "message": "CricLive data fetched successfully",
            "data": result
        }

    except Exception as error:

        return {
            "success": False,
            "message": str(error),
            "data": []
        }


# ============================================================
# BIG BALLS MATCH LIST
# ============================================================

def get_bigballs_all_matches():

    cached = get_cached("bigballs_all_matches")

    if cached:
        return cached

    result = fetch_bigballs("matches")

    set_cached(
        "bigballs_all_matches",
        result
    )

    return result


def extract_bigballs_matches(result):

    if not result.get("success"):
        return []

    data = result.get("data")

    if isinstance(data, dict):

        nested = data.get("data")

        if isinstance(nested, list):
            return nested

    if isinstance(data, list):
        return data

    return []


# ============================================================
# LIVE MATCHES
# ============================================================

def get_live_matches():

    result = get_bigballs_all_matches()

    matches = extract_bigballs_matches(result)

    live_matches = [
        match
        for match in matches
        if match.get("status") == "live"
    ]

    return {
        "success": True,
        "message": "Live matches fetched successfully",
        "data": live_matches
    }


# ============================================================
# UPCOMING MATCHES
# ============================================================

def get_upcoming_matches():

    result = get_bigballs_all_matches()

    matches = extract_bigballs_matches(result)

    upcoming_matches = [
        match
        for match in matches
        if match.get("status") == "scheduled"
    ]

    return {
        "success": True,
        "message": "Upcoming matches fetched successfully",
        "data": upcoming_matches
    }


# ============================================================
# RECENT MATCHES
# ============================================================

def get_recent_matches():

    result = get_bigballs_all_matches()

    matches = extract_bigballs_matches(result)

    recent_matches = [
        match
        for match in matches
        if match.get("status") == "finished"
    ]

    return {
        "success": True,
        "message": "Recent matches fetched successfully",
        "data": recent_matches
    }


# ============================================================
# FIND MATCH FROM BIG BALLS LIST
# ============================================================

def find_bigballs_match(match_id):

    result = get_bigballs_all_matches()

    matches = extract_bigballs_matches(result)

    for match in matches:

        if str(match.get("id")) == str(match_id):

            return {
                "success": True,
                "message": "Match found from Big Balls",
                "data": match
            }

    return {
        "success": False,
        "message": "Match not found in Big Balls list",
        "data": None
    }


# ============================================================
# SCORECARD
# Big Balls first, CricLive fallback
# ============================================================

def get_live_scorecard(
    match_id,
    slug=None
):

    bigballs_result = fetch_bigballs(
        f"matches/{match_id}/scorecard"
    )

    if bigballs_result.get("success"):

        return bigballs_result


    criclive_result = fetch_criclive(
        f"cricket/scorecard/{match_id}"
    )

    if criclive_result.get("success"):

        return criclive_result


    return {
        "success": False,
        "message": (
            "Scorecard unavailable from both providers"
        ),
        "data": None
    }


# ============================================================
# MATCH FACTS
# CricLive if available, otherwise Big Balls match object
# ============================================================

def get_match_facts(
    match_id,
    slug=None
):

    criclive_result = fetch_criclive(
        f"cricket/match-facts/{match_id}"
    )

    if criclive_result.get("success"):

        return criclive_result


    return find_bigballs_match(
        match_id
    )


# ============================================================
# SQUADS
# ============================================================

def get_match_squads(match_id):

    criclive_result = fetch_criclive(
        f"cricket/squads/{match_id}"
    )

    if criclive_result.get("success"):

        return criclive_result


    return {
        "success": False,
        "message": "Squad data unavailable",
        "data": []
    }


# ============================================================
# COMMENTARY
# ============================================================

def get_match_commentary(match_id):

    criclive_result = fetch_criclive(
        f"cricket/commentary/{match_id}"
    )

    if criclive_result.get("success"):

        return criclive_result


    return {
        "success": False,
        "message": "Commentary unavailable",
        "data": []
    }


# ============================================================
# HIGHLIGHTS
# ============================================================

def get_match_highlights(match_id):

    criclive_result = fetch_criclive(
        f"cricket/highlights/{match_id}"
    )

    if criclive_result.get("success"):

        return criclive_result


    return {
        "success": False,
        "message": "Highlights unavailable",
        "data": []
    }
# ============================================================
# BIG BALLS INDIVIDUAL MATCH DETAILS
# ============================================================

def get_bigballs_match_details(match_id):

    result = fetch_bigballs(
        f"matches/{match_id}"
    )

    if result.get("success"):
        return result

    return {
        "success": False,
        "message": "Individual match details unavailable",
        "data": None
    }