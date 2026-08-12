import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function ArchiveMatchDetails() {

  const { matchId } = useParams();
  const navigate = useNavigate();

  const [match, setMatch] = useState(null);
  const [scorecard, setScorecard] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =========================================================
  // LOAD MATCH DETAILS + SCORECARD
  // =========================================================

  useEffect(() => {

    const loadMatchDetails = async () => {

      try {

        setLoading(true);
        setError("");


        const response = await fetch(
          `${API_BASE_URL}/match-archive/${matchId}`
        );


        if (!response.ok) {

          throw new Error(
            "Unable to load historical match details."
          );

        }


        const data =
          await response.json();


        setMatch(
          data?.match || null
        );


        setScorecard(
          Array.isArray(data?.scorecard)
            ? data.scorecard
            : []
        );


      } catch (requestError) {

        console.error(requestError);

        setError(
          "Unable to load historical match details."
        );


      } finally {

        setLoading(false);

      }

    };


    loadMatchDetails();

  }, [matchId]);


  // =========================================================
  // VIEW ORIGINAL JSON
  // =========================================================

  const viewOriginalJson = () => {

    window.open(
      `${API_BASE_URL}/match-archive/${matchId}/json`,
      "_blank"
    );

  };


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
              Loading historical match details...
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


          {/* BACK BUTTON */}

          <button
            onClick={() =>
              navigate("/match-archive")
            }
            style={{
              marginBottom: "22px"
            }}
          >

            ← Back to Match Archive

          </button>


          {error && (

            <div className="error-message">

              {error}

            </div>

          )}


          {!match ? (

            <div className="empty-match-state">

              <h2>
                Match details not available
              </h2>

            </div>

          ) : (

            <>


              {/* ===========================================
                  MATCH HEADER
              =========================================== */}

              <div className="panel-heading">

                <div>

                  <h2>

                    🏏 {match.team1}
                    {" vs "}
                    {match.team2}

                  </h2>


                  <p>

                    {
                      match.match_type ||
                      "Historical Cricket Match"
                    }

                  </p>

                </div>

              </div>



              {/* ===========================================
                  MATCH INFORMATION
              =========================================== */}

              <div
                style={{
                  marginTop: "30px"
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
                      Match Date
                    </span>

                    <strong>
                      {match.match_date || "Not available"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Match Type
                    </span>

                    <strong>
                      {match.match_type || "Not available"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Venue
                    </span>

                    <strong>
                      {match.venue_name || "Not available"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Gender
                    </span>

                    <strong>
                      {match.gender || "Not available"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Winner
                    </span>

                    <strong>
                      {match.winner || "No result"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Match ID
                    </span>

                    <strong>
                      {match.id}
                    </strong>

                  </div>

                </div>

              </div>



              {/* ===========================================
                  TOSS
              =========================================== */}

              <div
                style={{
                  marginTop: "35px"
                }}
              >

                <h2>
                  🪙 Toss
                </h2>


                <div
                  className="team-result-grid"
                  style={{
                    marginTop: "18px"
                  }}
                >


                  <div>

                    <span>
                      Toss Winner
                    </span>

                    <strong>
                      {match.toss_winner || "Not available"}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Toss Decision
                    </span>

                    <strong>
                      {match.toss_decision || "Not available"}
                    </strong>

                  </div>

                </div>

              </div>



              {/* ===========================================
                  SCORECARD
              =========================================== */}

              {scorecard.length > 0 && (

                <div
                  style={{
                    marginTop: "40px"
                  }}
                >

                  <h2>
                    📊 Full Scorecard
                  </h2>


                  {scorecard.map(
                    (innings, inningsIndex) => (

                      <div
                        key={`innings-${inningsIndex}`}
                        style={{
                          marginTop: "28px"
                        }}
                      >


                        {/* INNINGS HEADER */}

                        <div
                          className="panel-heading"
                          style={{
                            marginBottom: "18px"
                          }}
                        >

                          <div>

                            <h2>
                              {innings.team}
                            </h2>

                            <p>

                              {
                                innings.score ||
                                `${innings.runs}/${innings.wickets}`
                              }

                              {" "}

                              (
                              {innings.overs}
                              {" ov"}
                              )

                            </p>

                          </div>

                        </div>



                        {/* BATTING */}

                        <h3>
                          🏏 Batting
                        </h3>


                        <div
                          style={{
                            marginTop: "12px",
                            overflowX: "auto"
                          }}
                        >

                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse"
                            }}
                          >

                            <thead>

                              <tr>

                                <th>
                                  Batter
                                </th>

                                <th>
                                  Dismissal
                                </th>

                                <th>
                                  R
                                </th>

                                <th>
                                  B
                                </th>

                                <th>
                                  4s
                                </th>

                                <th>
                                  6s
                                </th>

                                <th>
                                  SR
                                </th>

                              </tr>

                            </thead>


                            <tbody>

                              {innings.batting?.map(
                                (player, index) => (

                                  <tr
                                    key={`bat-${inningsIndex}-${index}`}
                                  >

                                    <td>
                                      {player.player_name}
                                    </td>

                                    <td>
                                      {player.dismissal}
                                    </td>

                                    <td>
                                      {player.runs}
                                    </td>

                                    <td>
                                      {player.balls}
                                    </td>

                                    <td>
                                      {player.fours}
                                    </td>

                                    <td>
                                      {player.sixes}
                                    </td>

                                    <td>
                                      {player.strike_rate}
                                    </td>

                                  </tr>

                                )
                              )}

                            </tbody>

                          </table>

                        </div>



                        {/* EXTRAS */}

                        <p
                          style={{
                            marginTop: "14px"
                          }}
                        >

                          <strong>
                            Extras:
                          </strong>{" "}

                          {innings.extras}

                        </p>



                        {/* BOWLING */}

                        <h3
                          style={{
                            marginTop: "28px"
                          }}
                        >

                          🎯 Bowling

                        </h3>


                        <div
                          style={{
                            marginTop: "12px",
                            overflowX: "auto"
                          }}
                        >

                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse"
                            }}
                          >

                            <thead>

                              <tr>

                                <th>
                                  Bowler
                                </th>

                                <th>
                                  O
                                </th>

                                <th>
                                  R
                                </th>

                                <th>
                                  W
                                </th>

                                <th>
                                  Econ
                                </th>

                              </tr>

                            </thead>


                            <tbody>

                              {innings.bowling?.map(
                                (player, index) => (

                                  <tr
                                    key={`bowl-${inningsIndex}-${index}`}
                                  >

                                    <td>
                                      {player.player_name}
                                    </td>

                                    <td>
                                      {player.overs}
                                    </td>

                                    <td>
                                      {player.runs}
                                    </td>

                                    <td>
                                      {player.wickets}
                                    </td>

                                    <td>
                                      {player.economy}
                                    </td>

                                  </tr>

                                )
                              )}

                            </tbody>

                          </table>

                        </div>


                      </div>

                    )
                  )}

                </div>

              )}



              {/* ===========================================
                  SOURCE JSON
              =========================================== */}

              <div
                style={{
                  marginTop: "40px"
                }}
              >

                <h2>
                  📁 Historical Data Source
                </h2>


                <div
                  className="team-result-grid"
                  style={{
                    marginTop: "18px"
                  }}
                >

                  <div>

                    <span>
                      Source File
                    </span>

                    <strong>
                      {match.source_file || "Not available"}
                    </strong>

                  </div>

                </div>


                <button
                  onClick={viewOriginalJson}
                  style={{
                    marginTop: "18px"
                  }}
                >

                  📁 View Original JSON

                </button>

              </div>


            </>

          )}

        </section>

      </main>

    </div>

  );

}


export default ArchiveMatchDetails;