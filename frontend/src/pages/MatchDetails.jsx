import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function MatchDetails() {

  const { matchId, slug } = useParams();
  const navigate = useNavigate();

  const [facts, setFacts] = useState(null);
  const [scorecard, setScorecard] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =========================================================
  // EXTRACT API DATA
  // =========================================================

  const extractData = (json) => {

    if (json?.data?.data !== undefined) {
      return json.data.data;
    }

    if (json?.data !== undefined) {
      return json.data;
    }

    return json;
  };


  // =========================================================
  // LOAD MATCH DETAILS
  // =========================================================

  useEffect(() => {

    const loadMatchDetails = async () => {

      try {

        setLoading(true);
        setError("");


        const safeSlug =
          encodeURIComponent(slug || "match");


        const [
          factsResponse,
          scorecardResponse
        ] = await Promise.allSettled([

          fetch(
            `${API_BASE_URL}/match-facts/${matchId}/${safeSlug}`
          ),

          fetch(
            `${API_BASE_URL}/live-scorecard/${matchId}/${safeSlug}`
          )

        ]);


        // MATCH FACTS

        if (
          factsResponse.status === "fulfilled" &&
          factsResponse.value.ok
        ) {

          const json =
            await factsResponse.value.json();

          if (json?.success !== false) {

            setFacts(
              extractData(json)
            );

          }

        }


        // SCORECARD

        if (
          scorecardResponse.status === "fulfilled" &&
          scorecardResponse.value.ok
        ) {

          const json =
            await scorecardResponse.value.json();

          if (json?.success !== false) {

            setScorecard(
              extractData(json)
            );

          }

        }


      } catch (requestError) {

        console.error(requestError);

        setError(
          "Unable to load match details."
        );

      } finally {

        setLoading(false);

      }

    };


    loadMatchDetails();

  }, [matchId, slug]);


  // =========================================================
  // MATCH OBJECT
  // =========================================================

  const match =
    facts?.match ||
    facts?.match_info ||
    facts ||
    {};


  // =========================================================
  // TEAM DATA
  // CricLive + Big Balls support
  // =========================================================

  const firstTeam =
    match?.first_team ||
    match?.home ||
    scorecard?.first_team ||
    scorecard?.home ||
    {};


  const secondTeam =
    match?.second_team ||
    match?.away ||
    scorecard?.second_team ||
    scorecard?.away ||
    {};


  const firstTeamName =
    firstTeam?.full_name ||
    firstTeam?.name ||
    "Team 1";


  const secondTeamName =
    secondTeam?.full_name ||
    secondTeam?.name ||
    "Team 2";


  // =========================================================
  // SCORE DATA
  // =========================================================

  const score =
    match?.score ||
    scorecard?.score ||
    {};


  const firstScore =
    firstTeam?.score ||
    score?.home ||
    score?.team1 ||
    "-";


  const secondScore =
    secondTeam?.score ||
    score?.away ||
    score?.team2 ||
    "-";


  // =========================================================
  // MATCH STATUS
  // =========================================================

  const status =
    match?.status_detail ||
    match?.state ||
    match?.short_status ||
    match?.status ||
    "Not available";


  const formatStatus = () => {

    if (status === "live") {
      return "🔴 LIVE";
    }

    if (status === "scheduled") {
      return "📅 UPCOMING";
    }

    if (status === "finished") {
      return "✅ COMPLETED";
    }

    return status;
  };


  // =========================================================
  // DATE / TIME
  // =========================================================

  const formatDate = (value) => {

    if (!value) {
      return "Not available";
    }

    try {

      return new Date(value)
        .toLocaleString();

    } catch {

      return value;

    }

  };


  // =========================================================
  // VENUE
  // =========================================================

  const venue =
    match?.venue?.name ||
    match?.venue ||
    scorecard?.venue?.name ||
    scorecard?.venue ||
    "Not available";


  const city =
    match?.venue?.city ||
    match?.city ||
    match?.venue_city ||
    scorecard?.city ||
    "";


  // =========================================================
  // SERIES / LEAGUE
  // =========================================================

  const seriesName =
    match?.series_name ||
    match?.league ||
    match?.series ||
    "Cricket Match";


  // =========================================================
  // FORMAT
  // =========================================================

  const matchFormat =
    match?.format ||
    match?.match_type ||
    match?.league ||
    "Cricket";


  // =========================================================
  // INNINGS
  // =========================================================

  const innings =
    scorecard?.innings ||
    scorecard?.scorecard ||
    match?.innings ||
    [];


  // =========================================================
  // BATTING ROWS
  // =========================================================

  const battingRows = [];


  if (Array.isArray(innings)) {

    innings.forEach((inning) => {

      const batting =
        inning?.batting ||
        inning?.batsmen ||
        inning?.batters ||
        [];


      if (Array.isArray(batting)) {

        batting.forEach((player) => {

          battingRows.push(player);

        });

      }

    });

  }


  // =========================================================
  // BOWLING ROWS
  // =========================================================

  const bowlingRows = [];


  if (Array.isArray(innings)) {

    innings.forEach((inning) => {

      const bowling =
        inning?.bowling ||
        inning?.bowlers ||
        [];


      if (Array.isArray(bowling)) {

        bowling.forEach((player) => {

          bowlingRows.push(player);

        });

      }

    });

  }


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (

      <div className="app-layout">

        <Sidebar />

        <main className="main-content">

          <Topbar />

          <section className="dashboard-panel">

            <p>
              Loading match details...
            </p>

          </section>

        </main>

      </div>

    );

  }


  // =========================================================
  // PAGE
  // =========================================================

  return (

    <div className="app-layout">


      <Sidebar />


      <main className="main-content">


        <Topbar />


        <section className="dashboard-panel">


          {/* BACK */}

          <button

            onClick={() =>
              navigate("/live-matches")
            }

            style={{
              marginBottom: "22px"
            }}

          >

            ← Back to Match Centre

          </button>



          {
            error &&
            (

              <div className="error-message">

                {error}

              </div>

            )
          }



          {
            !facts ? (

              <div className="empty-match-state">

                <h2>
                  Match details not available
                </h2>

              </div>

            ) : (

              <>


                {/* ===========================================
                    HEADER
                =========================================== */}

                <div className="panel-heading">


                  <div>


                    <h2>

                      🏏 {firstTeamName}
                      {" vs "}
                      {secondTeamName}

                    </h2>


                    <p>
                      {seriesName}
                    </p>


                    <p
                      style={{
                        marginTop: "8px"
                      }}
                    >

                      {formatStatus()}

                    </p>


                  </div>


                </div>



                {/* ===========================================
                    MAIN SCORE
                =========================================== */}

                <div

                  className="team-result-grid"

                  style={{
                    marginTop: "25px"
                  }}

                >


                  <div>

                    <span>
                      {firstTeamName}
                    </span>

                    <strong>
                      {firstScore}
                    </strong>

                  </div>



                  <div>

                    <span>
                      {secondTeamName}
                    </span>

                    <strong>
                      {secondScore}
                    </strong>

                  </div>


                </div>



                {/* ===========================================
                    MATCH INFORMATION
                =========================================== */}

                <div
                  style={{
                    marginTop: "35px"
                  }}
                >


                  <h2>
                    📋 Match Information
                  </h2>


                  <div

                    className="team-result-grid"

                    style={{
                      marginTop: "18px"
                    }}

                  >


                    <div>

                      <span>
                        Series / League
                      </span>

                      <strong>
                        {seriesName}
                      </strong>

                    </div>



                    <div>

                      <span>
                        Format
                      </span>

                      <strong>
                        {matchFormat}
                      </strong>

                    </div>



                    <div>

                      <span>
                        Status
                      </span>

                      <strong>
                        {formatStatus()}
                      </strong>

                    </div>



                    <div>

                      <span>
                        Date / Time
                      </span>

                      <strong>

                        {
                          formatDate(
                            match?.kickoff_utc ||
                            match?.date ||
                            match?.start_date
                          )
                        }

                      </strong>

                    </div>



                    <div>

                      <span>
                        Venue
                      </span>

                      <strong>
                        {venue}
                      </strong>

                    </div>



                    {
                      city &&
                      (

                        <div>

                          <span>
                            City
                          </span>

                          <strong>
                            {city}
                          </strong>

                        </div>

                      )
                    }



                    <div>

                      <span>
                        Match ID
                      </span>

                      <strong>
                        {matchId}
                      </strong>

                    </div>


                  </div>


                </div>



                {/* ===========================================
                    INNINGS SCORECARD
                =========================================== */}

                {
                  Array.isArray(innings) &&
                  innings.length > 0 &&
                  (

                    <div
                      style={{
                        marginTop: "35px"
                      }}
                    >


                      <h2>
                        📊 Scorecard
                      </h2>


                      <div

                        className="team-result-grid"

                        style={{
                          marginTop: "18px"
                        }}

                      >


                        {
                          innings.map(
                            (
                              inning,
                              index
                            ) => (

                              <div
                                key={`inning-${index}`}
                              >


                                <span>

                                  {
                                    inning?.team_name ||
                                    inning?.team ||
                                    `Innings ${index + 1}`
                                  }

                                </span>


                                <strong>

                                  {
                                    inning?.score ||
                                    (
                                      inning?.runs !== undefined
                                        ? `${inning.runs}${
                                            inning?.wickets !== undefined
                                              ? `/${inning.wickets}`
                                              : ""
                                          }${
                                            inning?.overs !== undefined
                                              ? ` (${inning.overs} ov)`
                                              : ""
                                          }`
                                        : "-"
                                    )
                                  }

                                </strong>


                              </div>

                            )
                          )
                        }


                      </div>


                    </div>

                  )
                }



                {/* ===========================================
                    BATTING
                =========================================== */}

                {
                  battingRows.length > 0 &&
                  (

                    <div
                      style={{
                        marginTop: "35px"
                      }}
                    >


                      <h2>
                        🏏 Batting
                      </h2>


                      <div
                        style={{
                          overflowX: "auto",
                          marginTop: "18px"
                        }}
                      >


                        <table
                          style={{
                            width: "100%"
                          }}
                        >


                          <thead>

                            <tr>

                              <th>Batter</th>

                              <th>R</th>

                              <th>B</th>

                              <th>4s</th>

                              <th>6s</th>

                              <th>SR</th>

                            </tr>

                          </thead>



                          <tbody>


                            {
                              battingRows.map(
                                (
                                  player,
                                  index
                                ) => (

                                  <tr
                                    key={`bat-${index}`}
                                  >


                                    <td>

                                      {
                                        player?.name ||
                                        player?.player_name ||
                                        player?.batter ||
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.runs ??
                                        player?.r ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.balls ??
                                        player?.balls_faced ??
                                        player?.b ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.fours ??
                                        player?.["4s"] ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.sixes ??
                                        player?.["6s"] ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.strike_rate ??
                                        player?.sr ??
                                        "-"
                                      }

                                    </td>


                                  </tr>

                                )
                              )
                            }


                          </tbody>


                        </table>


                      </div>


                    </div>

                  )
                }



                {/* ===========================================
                    BOWLING
                =========================================== */}

                {
                  bowlingRows.length > 0 &&
                  (

                    <div
                      style={{
                        marginTop: "35px"
                      }}
                    >


                      <h2>
                        🎯 Bowling
                      </h2>


                      <div
                        style={{
                          overflowX: "auto",
                          marginTop: "18px"
                        }}
                      >


                        <table
                          style={{
                            width: "100%"
                          }}
                        >


                          <thead>


                            <tr>

                              <th>Bowler</th>

                              <th>O</th>

                              <th>R</th>

                              <th>W</th>

                              <th>Econ</th>

                            </tr>


                          </thead>



                          <tbody>


                            {
                              bowlingRows.map(
                                (
                                  player,
                                  index
                                ) => (

                                  <tr
                                    key={`bowl-${index}`}
                                  >


                                    <td>

                                      {
                                        player?.name ||
                                        player?.player_name ||
                                        player?.bowler ||
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.overs ??
                                        player?.o ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.runs ??
                                        player?.runs_conceded ??
                                        player?.r ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.wickets ??
                                        player?.w ??
                                        "-"
                                      }

                                    </td>


                                    <td>

                                      {
                                        player?.economy ??
                                        player?.economy_rate ??
                                        player?.econ ??
                                        "-"
                                      }

                                    </td>


                                  </tr>

                                )
                              )
                            }


                          </tbody>


                        </table>


                      </div>


                    </div>

                  )
                }


                {/* No umpire / referee sections */}


              </>

            )
          }


        </section>


      </main>


    </div>

  );

}


export default MatchDetails;