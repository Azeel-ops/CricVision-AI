import re


def balls_to_overs(balls: int) -> str:
    if balls < 0:
        return "-"

    completed_overs = balls // 6
    remaining_balls = balls % 6

    return f"{completed_overs}.{remaining_balls}"


def overs_to_balls(overs) -> int:
    if overs in (None, "", "-"):
        return 0

    try:
        overs_text = str(overs)

        if "." in overs_text:
            whole_overs, balls = overs_text.split(".", 1)
            return int(whole_overs) * 6 + int(balls)

        return int(float(overs_text)) * 6

    except (ValueError, TypeError):
        return 0


def extract_runs_and_balls(status: str):
    if not status:
        return None, None

    pattern = r"need\s+(\d+)\s+runs?\s+(?:from|in)\s+(\d+)\s+balls?"
    match = re.search(pattern, status, re.IGNORECASE)

    if not match:
        return None, None

    runs_needed = int(match.group(1))
    balls_remaining = int(match.group(2))

    return runs_needed, balls_remaining


def detect_match_state(status: str, complete: bool = False) -> str:
    status_lower = (status or "").lower()

    if complete:
        return "COMPLETED"

    completed_words = [
        "won by",
        "match tied",
        "match drawn",
        "drawn",
        "no result",
        "abandoned",
    ]

    if any(word in status_lower for word in completed_words):
        return "COMPLETED"

    if "innings break" in status_lower:
        return "INNINGS_BREAK"

    if "rain" in status_lower or "delay" in status_lower:
        return "DELAYED"

    if "need" in status_lower or "in progress" in status_lower:
        return "LIVE"

    return "UNKNOWN"


def calculate_match_intelligence(scorecard: dict) -> dict:
    match_header = scorecard.get("match_header", {})
    innings = scorecard.get("innings", [])
    live = scorecard.get("live", {})

    status = live.get("status") or match_header.get("status") or ""
    complete = bool(match_header.get("complete", False))

    match_state = detect_match_state(status, complete)

    current_innings = innings[-1] if innings else {}

    current_score = int(current_innings.get("score") or 0)
    wickets_lost = int(current_innings.get("wickets") or 0)
    wickets_remaining = max(10 - wickets_lost, 0)

    target = int(live.get("target") or 0)

    runs_needed_from_status, balls_from_status = extract_runs_and_balls(status)

    if match_state == "COMPLETED":
        runs_needed = None
        balls_remaining = None
        overs_remaining = None
        required_run_rate = None
    else:
        runs_needed = runs_needed_from_status

        if runs_needed is None and target > 0:
            runs_needed = max(target - current_score, 0)

        balls_remaining = balls_from_status

        if balls_remaining is None:
            api_overs_remaining = live.get("overs_remaining")
            balls_remaining = overs_to_balls(api_overs_remaining)

            if balls_remaining == 0:
                balls_remaining = None

        overs_remaining = (
            balls_to_overs(balls_remaining)
            if balls_remaining is not None
            else None
        )

        required_run_rate = None

        if runs_needed is not None and balls_remaining:
            required_run_rate = round(
                runs_needed * 6 / balls_remaining,
                2,
            )

    current_overs = current_innings.get("overs")
    current_balls = overs_to_balls(current_overs)

    current_run_rate = None

    if current_balls > 0:
        current_run_rate = round(
            current_score * 6 / current_balls,
            2,
        )

    pressure = "Unknown"
    prediction = "Unavailable"

    batting_win_probability = None
    bowling_win_probability = None
    confidence = None

    if match_state == "COMPLETED":
        pressure = "Match finished"
        prediction = status or "Completed"

    elif required_run_rate is not None:
        if wickets_remaining <= 2 and required_run_rate >= 12:
            pressure = "Extreme"
            prediction = "Bowling team strongly favoured"
            batting_win_probability = 8
            bowling_win_probability = 92
            confidence = 91

        elif wickets_remaining <= 3 and required_run_rate >= 9:
            pressure = "Very High"
            prediction = "Bowling team favoured"
            batting_win_probability = 22
            bowling_win_probability = 78
            confidence = 82

        elif required_run_rate <= 6 and wickets_remaining >= 6:
            pressure = "Low"
            prediction = "Batting team strongly favoured"
            batting_win_probability = 82
            bowling_win_probability = 18
            confidence = 86

        elif required_run_rate <= 8 and wickets_remaining >= 5:
            pressure = "Moderate"
            prediction = "Batting team slightly favoured"
            batting_win_probability = 64
            bowling_win_probability = 36
            confidence = 72

        elif required_run_rate >= 10:
            pressure = "High"
            prediction = "Bowling team slightly favoured"
            batting_win_probability = 38
            bowling_win_probability = 62
            confidence = 66

        else:
            pressure = "Medium"
            prediction = "Match still competitive"
            batting_win_probability = 50
            bowling_win_probability = 50
            confidence = 55

    return {
        "match_state": match_state,
    "status": status,
    "current_score": current_score,
    "wickets_lost": wickets_lost,
    "wickets_remaining": wickets_remaining,
    "target": target or None,
    "runs_needed": runs_needed,
    "balls_remaining": balls_remaining,
    "overs_remaining": overs_remaining,
    "current_run_rate": current_run_rate,
    "required_run_rate": required_run_rate,
    "pressure": pressure,
    "prediction": prediction,
    "batting_win_probability": batting_win_probability,
    "bowling_win_probability": bowling_win_probability,
    "confidence": confidence,
}