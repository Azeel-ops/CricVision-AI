from fastapi import APIRouter

from services.cricket_engine import calculate_match_intelligence

from services.live_matches import (
    get_live_matches,
    get_recent_matches,
    get_upcoming_matches,
    get_live_scorecard,
    get_match_facts,
    get_match_squads,
    get_match_commentary,
    get_match_highlights,
    get_bigballs_match_details,
)


router = APIRouter()


# ============================================================
# LIVE MATCHES
# ============================================================

@router.get("/live-matches")
def live_matches():

    return get_live_matches()


# ============================================================
# RECENT MATCHES
# ============================================================

@router.get("/recent-matches")
def recent_matches():

    return get_recent_matches()


# ============================================================
# UPCOMING MATCHES
# ============================================================

@router.get("/upcoming-matches")
def upcoming_matches():

    return get_upcoming_matches()


# ============================================================
# LIVE SCORECARD
# ============================================================

@router.get("/live-scorecard/{match_id}/{slug}")
def live_scorecard(
    match_id: str,
    slug: str
):

    return get_live_scorecard(
        match_id,
        slug
    )


# ============================================================
# MATCH FACTS
# ============================================================

@router.get("/match-facts/{match_id}/{slug}")
def match_facts(
    match_id: str,
    slug: str
):

    return get_match_facts(
        match_id,
        slug
    )


# ============================================================
# BIG BALLS INDIVIDUAL MATCH DETAILS
# ============================================================

@router.get("/bigballs-match/{match_id}")
def bigballs_match(
    match_id: str
):

    return get_bigballs_match_details(
        match_id
    )


# ============================================================
# MATCH SQUADS
# ============================================================

@router.get("/match-squads/{match_id}")
def match_squads(
    match_id: str
):

    return get_match_squads(
        match_id
    )


# ============================================================
# MATCH COMMENTARY
# ============================================================

@router.get("/match-commentary/{match_id}")
def match_commentary(
    match_id: str
):

    return get_match_commentary(
        match_id
    )


# ============================================================
# MATCH HIGHLIGHTS
# ============================================================

@router.get("/match-highlights/{match_id}")
def match_highlights(
    match_id: str
):

    return get_match_highlights(
        match_id
    )


# ============================================================
# MATCH INTELLIGENCE
# ============================================================

@router.get("/match-intelligence/{match_id}/{slug}")
def match_intelligence(
    match_id: str,
    slug: str
):

    scorecard_result = get_live_scorecard(
        match_id,
        slug
    )


    if not scorecard_result.get("success"):

        return {
            "success": False,
            "message": (
                scorecard_result.get("message")
                or "Scorecard unavailable"
            ),
            "data": None
        }


    scorecard = scorecard_result.get(
        "data",
        scorecard_result
    )


    try:

        intelligence = (
            calculate_match_intelligence(
                scorecard
            )
        )

        return {
            "success": True,
            "data": intelligence
        }


    except Exception as error:

        return {
            "success": False,
            "message": str(error),
            "data": None
        }