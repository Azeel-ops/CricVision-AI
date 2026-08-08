from fastapi import APIRouter
from services.cricket_engine import calculate_match_intelligence
from services.live_matches import (
    get_live_matches,
    get_recent_matches,
    get_upcoming_matches,
    get_live_scorecard,
    get_match_facts,
)

router = APIRouter()


@router.get("/live-matches")
def live_matches():
    return get_live_matches()


@router.get("/recent-matches")
def recent_matches():
    return get_recent_matches()


@router.get("/upcoming-matches")
def upcoming_matches():
    return get_upcoming_matches()

@router.get("/live-scorecard/{match_id}/{slug}")
def live_scorecard(match_id: int, slug: str):
    return get_live_scorecard(match_id, slug)

@router.get("/match-facts/{match_id}/{slug}")
def match_facts(match_id: int, slug: str):
    return get_match_facts(match_id, slug)

@router.get("/match-intelligence/{match_id}/{slug}")
def match_intelligence(match_id: int, slug: str):
    scorecard_result = get_live_scorecard(match_id, slug)

    if not scorecard_result.get("success"):
        return {
            "success": False,
            "message": scorecard_result.get(
                "message",
                "Scorecard unavailable"
            ),
            "data": None
        }

    scorecard = scorecard_result.get("data", scorecard_result)
    intelligence = calculate_match_intelligence(scorecard)

    return {
        "success": True,
        "data": intelligence
    }