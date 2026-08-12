import json
from pathlib import Path
from collections import defaultdict

from fastapi import APIRouter, Query, HTTPException
from sqlalchemy import text

from database import engine


router = APIRouter()


# ============================================================
# DATASET LOCATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent.parent

DATASET_FOLDER = BASE_DIR / "datasets" / "cricksheet"


# ============================================================
# FIND ORIGINAL JSON FILE
# ============================================================

def get_json_path(source_file):

    if not source_file:
        return None

    safe_filename = Path(str(source_file)).name

    json_path = DATASET_FOLDER / safe_filename

    if json_path.exists():
        return json_path

    if not safe_filename.lower().endswith(".json"):

        json_path = DATASET_FOLDER / f"{safe_filename}.json"

        if json_path.exists():
            return json_path

    return None


# ============================================================
# LOAD ORIGINAL CRICSHEET JSON
# ============================================================

def load_match_json(source_file):

    json_path = get_json_path(source_file)

    if not json_path:
        return None

    try:

        with open(
            json_path,
            "r",
            encoding="utf-8"
        ) as file:

            return json.load(file)

    except Exception:

        return None


# ============================================================
# FORMAT OVERS
# Example:
# 23 legal balls = 3.5 overs
# ============================================================

def format_overs(legal_balls):

    overs = legal_balls // 6
    balls = legal_balls % 6

    return f"{overs}.{balls}"


# ============================================================
# PROCESS ONE INNINGS
# ============================================================

def process_innings(innings):

    team_name = innings.get(
        "team",
        "Unknown Team"
    )

    batting = defaultdict(
        lambda: {
            "runs": 0,
            "balls": 0,
            "fours": 0,
            "sixes": 0,
            "dismissal": "not out"
        }
    )

    bowling = defaultdict(
        lambda: {
            "legal_balls": 0,
            "runs": 0,
            "wickets": 0
        }
    )

    total_runs = 0
    total_wickets = 0
    legal_balls_total = 0
    extras_total = 0

    overs = innings.get(
        "overs",
        []
    )


    for over in overs:

        deliveries = over.get(
            "deliveries",
            []
        )

        for delivery in deliveries:

            batter = delivery.get(
                "batter",
                "Unknown"
            )

            bowler = delivery.get(
                "bowler",
                "Unknown"
            )

            non_striker = delivery.get(
                "non_striker"
            )

            runs = delivery.get(
                "runs",
                {}
            )

            extras = delivery.get(
                "extras",
                {}
            )


            batter_runs = int(
                runs.get(
                    "batter",
                    0
                ) or 0
            )

            total_delivery_runs = int(
                runs.get(
                    "total",
                    0
                ) or 0
            )


            # =================================================
            # TOTAL RUNS
            # =================================================

            total_runs += total_delivery_runs


            # =================================================
            # BATTER
            # =================================================

            batting[batter]["runs"] += batter_runs

            if batter_runs == 4:
                batting[batter]["fours"] += 1

            if batter_runs == 6:
                batting[batter]["sixes"] += 1


            if non_striker:
                batting[non_striker]


            # =================================================
            # LEGAL DELIVERY
            # =================================================

            is_wide = "wides" in extras
            is_no_ball = "noballs" in extras

            legal_delivery = (
                not is_wide
                and not is_no_ball
            )


            if legal_delivery:

                batting[batter]["balls"] += 1

                bowling[bowler][
                    "legal_balls"
                ] += 1

                legal_balls_total += 1


            # =================================================
            # EXTRAS
            # =================================================

            extras_runs = (
                total_delivery_runs
                - batter_runs
            )

            extras_total += extras_runs


            # =================================================
            # BOWLER RUNS
            # =================================================

            byes = int(
                extras.get(
                    "byes",
                    0
                ) or 0
            )

            legbyes = int(
                extras.get(
                    "legbyes",
                    0
                ) or 0
            )

            penalty = int(
                extras.get(
                    "penalty",
                    0
                ) or 0
            )


            bowler_runs = (
                total_delivery_runs
                - byes
                - legbyes
                - penalty
            )


            bowling[bowler]["runs"] += max(
                bowler_runs,
                0
            )


            # =================================================
            # WICKETS
            # =================================================

            wickets = delivery.get(
                "wickets",
                []
            )


            for wicket in wickets:

                player_out = wicket.get(
                    "player_out",
                    "Unknown"
                )

                kind = wicket.get(
                    "kind",
                    "unknown"
                )

                fielders = wicket.get(
                    "fielders",
                    []
                )


                if kind != "retired hurt":

                    total_wickets += 1


                non_bowler_wickets = {
                    "run out",
                    "retired hurt",
                    "retired out",
                    "obstructing the field"
                }


                if kind not in non_bowler_wickets:

                    bowling[bowler][
                        "wickets"
                    ] += 1


                dismissal_text = kind


                if fielders:

                    fielder_names = []

                    for fielder in fielders:

                        if isinstance(
                            fielder,
                            dict
                        ):

                            name = fielder.get(
                                "name"
                            )

                            if name:

                                fielder_names.append(
                                    name
                                )


                        elif isinstance(
                            fielder,
                            str
                        ):

                            fielder_names.append(
                                fielder
                            )


                    if fielder_names:

                        dismissal_text += (
                            " ("
                            + ", ".join(
                                fielder_names
                            )
                            + ")"
                        )


                batting[player_out][
                    "dismissal"
                ] = dismissal_text


    # ========================================================
    # BATTING TABLE
    # ========================================================

    batting_table = []


    for player_name, stats in batting.items():

        balls = stats["balls"]
        runs = stats["runs"]

        strike_rate = (
            runs / balls * 100
            if balls > 0
            else 0
        )


        batting_table.append(
            {
                "player_name": player_name,

                "runs": runs,

                "balls": balls,

                "fours": stats["fours"],

                "sixes": stats["sixes"],

                "strike_rate": round(
                    strike_rate,
                    2
                ),

                "dismissal": stats[
                    "dismissal"
                ]
            }
        )


    # ========================================================
    # BOWLING TABLE
    # ========================================================

    bowling_table = []


    for player_name, stats in bowling.items():

        balls = stats[
            "legal_balls"
        ]

        runs = stats[
            "runs"
        ]

        wickets = stats[
            "wickets"
        ]


        overs_decimal = (
            balls / 6
            if balls > 0
            else 0
        )


        economy = (
            runs / overs_decimal
            if overs_decimal > 0
            else 0
        )


        bowling_table.append(
            {
                "player_name": player_name,

                "overs": format_overs(
                    balls
                ),

                "balls": balls,

                "runs": runs,

                "wickets": wickets,

                "economy": round(
                    economy,
                    2
                )
            }
        )


    return {
        "team": team_name,

        "runs": total_runs,

        "wickets": total_wickets,

        "overs": format_overs(
            legal_balls_total
        ),

        "extras": extras_total,

        "score": (
            f"{total_runs}/{total_wickets}"
        ),

        "batting": batting_table,

        "bowling": bowling_table
    }


# ============================================================
# BUILD COMPLETE SCORECARD
# ============================================================

def build_scorecard(match_json):

    if not match_json:
        return []

    innings_list = match_json.get(
        "innings",
        []
    )

    scorecard = []


    for innings in innings_list:

        scorecard.append(
            process_innings(
                innings
            )
        )


    return scorecard


# ============================================================
# MATCH ARCHIVE
#
# No search:
# Latest 100 matches
#
# Team search:
# ALL matches for EXACT team
#
# Example:
# India -> India only
# NOT India A / India Women / India U19
# ============================================================

@router.get("/match-archive")
def match_archive(
    team: str = "",
    limit: int = Query(
        default=100,
        ge=1,
        le=500
    )
):

    team = team.strip()


    with engine.connect() as connection:

        # ====================================================
        # EXACT TEAM SEARCH
        # ====================================================

        if team:

            rows = connection.execute(
                text("""
                    SELECT
                        id,
                        match_date,
                        venue_name,
                        team1,
                        team2,
                        winner,
                        toss_winner,
                        toss_decision,
                        match_type,
                        source_file,
                        gender

                    FROM matches

                    WHERE
                        LOWER(TRIM(team1)) = LOWER(TRIM(:team))
                        OR
                        LOWER(TRIM(team2)) = LOWER(TRIM(:team))

                    ORDER BY match_date DESC
                """),
                {
                    "team": team
                }
            ).mappings().all()


        # ====================================================
        # NORMAL ARCHIVE
        # LATEST 100 BY DEFAULT
        # ====================================================

        else:

            rows = connection.execute(
                text("""
                    SELECT
                        id,
                        match_date,
                        venue_name,
                        team1,
                        team2,
                        winner,
                        toss_winner,
                        toss_decision,
                        match_type,
                        source_file,
                        gender

                    FROM matches

                    ORDER BY match_date DESC

                    LIMIT :limit
                """),
                {
                    "limit": limit
                }
            ).mappings().all()


    return {
        "success": True,

        "count": len(rows),

        "search_mode": (
            "exact_team_all_matches"
            if team
            else "latest_matches"
        ),

        "searched_team": (
            team
            if team
            else None
        ),

        "matches": [

            {
                "id": row["id"],

                "match_date": (
                    str(
                        row["match_date"]
                    )
                    if row["match_date"]
                    is not None
                    else None
                ),

                "venue_name": row[
                    "venue_name"
                ],

                "team1": row[
                    "team1"
                ],

                "team2": row[
                    "team2"
                ],

                "winner": row[
                    "winner"
                ],

                "toss_winner": row[
                    "toss_winner"
                ],

                "toss_decision": row[
                    "toss_decision"
                ],

                "match_type": row[
                    "match_type"
                ],

                "source_file": row[
                    "source_file"
                ],

                "gender": row[
                    "gender"
                ]
            }

            for row in rows
        ]
    }


# ============================================================
# SINGLE HISTORICAL MATCH
# + FORMATTED SCORECARD
# ============================================================

@router.get("/match-archive/{match_id}")
def match_archive_details(
    match_id: int
):

    with engine.connect() as connection:

        row = connection.execute(
            text("""
                SELECT
                    id,
                    match_date,
                    venue_name,
                    team1,
                    team2,
                    winner,
                    toss_winner,
                    toss_decision,
                    match_type,
                    source_file,
                    gender

                FROM matches

                WHERE id = :match_id
            """),
            {
                "match_id": match_id
            }
        ).mappings().first()


    if not row:

        raise HTTPException(
            status_code=404,
            detail="Historical match not found"
        )


    match_json = load_match_json(
        row["source_file"]
    )


    scorecard = build_scorecard(
        match_json
    )


    return {
        "success": True,

        "match": {

            "id": row["id"],

            "match_date": (
                str(
                    row["match_date"]
                )
                if row["match_date"]
                is not None
                else None
            ),

            "venue_name": row[
                "venue_name"
            ],

            "team1": row[
                "team1"
            ],

            "team2": row[
                "team2"
            ],

            "winner": row[
                "winner"
            ],

            "toss_winner": row[
                "toss_winner"
            ],

            "toss_decision": row[
                "toss_decision"
            ],

            "match_type": row[
                "match_type"
            ],

            "source_file": row[
                "source_file"
            ],

            "gender": row[
                "gender"
            ]
        },

        "scorecard": scorecard,

        "scorecard_available": (
            len(scorecard) > 0
        )
    }


# ============================================================
# ORIGINAL CRICSHEET JSON
# READ ONLY
# ============================================================

@router.get(
    "/match-archive/{match_id}/json"
)
def match_archive_json(
    match_id: int
):

    with engine.connect() as connection:

        row = connection.execute(
            text("""
                SELECT
                    source_file

                FROM matches

                WHERE id = :match_id
            """),
            {
                "match_id": match_id
            }
        ).mappings().first()


    if not row:

        raise HTTPException(
            status_code=404,
            detail="Historical match not found"
        )


    match_json = load_match_json(
        row["source_file"]
    )


    if not match_json:

        raise HTTPException(
            status_code=404,
            detail="Original JSON file not found"
        )


    return {
        "success": True,

        "match_id": match_id,

        "source_file": row[
            "source_file"
        ],

        "data": match_json
    }