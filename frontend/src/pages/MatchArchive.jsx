import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function MatchArchive() {

  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [searchTeam, setSearchTeam] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const matchesPerPage = 50;


  // =========================================================
  // LOAD MATCHES
  // =========================================================

  const loadMatches = async (team = "") => {

    try {

      setLoading(true);
      setError("");
      setCurrentPage(1);

      let url =
        `${API_BASE_URL}/match-archive?limit=100`;

      if (team.trim()) {

        url +=
          `&team=${encodeURIComponent(
            team.trim()
          )}`;

      }

      const response = await fetch(url);

      if (!response.ok) {

        throw new Error(
          "Unable to load match archive."
        );

      }

      const data =
        await response.json();

      setMatches(
        Array.isArray(data?.matches)
          ? data.matches
          : []
      );


    } catch (requestError) {

      console.error(requestError);

      setError(
        "Unable to load historical matches."
      );

      setMatches([]);

    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    loadMatches();

  }, []);


  // =========================================================
  // SEARCH
  // =========================================================

  const handleSearch = () => {

    loadMatches(
      searchTeam
    );

  };


  const clearSearch = () => {

    setSearchTeam("");

    loadMatches("");

  };


  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      matches.length / matchesPerPage
    )
  );


  const paginatedMatches = useMemo(
    () => {

      const startIndex =
        (currentPage - 1) *
        matchesPerPage;

      const endIndex =
        startIndex +
        matchesPerPage;

      return matches.slice(
        startIndex,
        endIndex
      );

    },
    [
      matches,
      currentPage
    ]
  );


  const goToPreviousPage = () => {

    setCurrentPage(
      (page) =>
        Math.max(
          page - 1,
          1
        )
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };


  const goToNextPage = () => {

    setCurrentPage(
      (page) =>
        Math.min(
          page + 1,
          totalPages
        )
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };


  // =========================================================
  // OPEN MATCH DETAILS
  // =========================================================

  const openMatch = (matchId) => {

    navigate(
      `/match-archive/${matchId}`
    );

  };


  // =========================================================
  // PAGE
  // =========================================================

  return (

    <div className="app-layout">

      <Sidebar />


      <main className="main-content">

        <Topbar />


        <section className="dashboard-panel">


          {/* HEADING */}

          <div className="panel-heading">

            <div>

              <h2>
                🗂️ Match Archive
              </h2>

              <p>
                Explore historical cricket matches
                from the CricVision dataset.
              </p>

            </div>

          </div>


          {/* SEARCH */}

          <div
            className="team-controls"
            style={{
              marginTop: "25px"
            }}
          >

            <input
              type="text"
              placeholder="Search exact team..."
              value={searchTeam}
              onChange={(event) =>
                setSearchTeam(
                  event.target.value
                )
              }
              onKeyDown={(event) => {

                if (
                  event.key === "Enter"
                ) {

                  handleSearch();

                }

              }}
            />


            <button
              onClick={handleSearch}
              disabled={loading}
            >

              Search

            </button>


            <button
              onClick={clearSearch}
              disabled={loading}
            >

              Clear

            </button>

          </div>


          {/* ERROR */}

          {error && (

            <div className="error-message">

              {error}

            </div>

          )}


          {/* RESULT INFO */}

          {!loading && !error && (

            <div
              style={{
                marginTop: "20px",
                display: "flex",
                justifyContent: "space-between",
                gap: "15px",
                flexWrap: "wrap"
              }}
            >

              <p>

                Total matches:{" "}

                <strong>
                  {matches.length}
                </strong>

              </p>


              <p>

                Page{" "}

                <strong>
                  {currentPage}
                </strong>

                {" of "}

                <strong>
                  {totalPages}
                </strong>

              </p>

            </div>

          )}


          {/* MATCHES */}

          {loading ? (

            <p
              style={{
                marginTop: "25px"
              }}
            >

              Loading historical matches...

            </p>

          ) : matches.length === 0 ? (

            <div
              className="empty-match-state"
              style={{
                marginTop: "25px"
              }}
            >

              <h2>
                No Matches Found
              </h2>

              <p>
                Try another exact team name.
              </p>

            </div>

          ) : (

            <>

              <div
                className="match-grid"
                style={{
                  marginTop: "25px"
                }}
              >

                {paginatedMatches.map(
                  (match) => (

                    <article
                      className="match-card"
                      key={match.id}
                      onClick={() =>
                        openMatch(
                          match.id
                        )
                      }
                      style={{
                        cursor: "pointer"
                      }}
                    >

                      <div className="match-card-header">

                        <span className="match-badge recent">

                          HISTORICAL

                        </span>

                        <span>

                          {
                            match.match_type ||
                            "T20"
                          }

                        </span>

                      </div>


                      <h3>

                        {
                          match.team1 ||
                          "Team 1"
                        }

                        {" vs "}

                        {
                          match.team2 ||
                          "Team 2"
                        }

                      </h3>


                      <p className="match-description">

                        📅{" "}

                        {
                          match.match_date ||
                          "Date unavailable"
                        }

                      </p>


                      <div className="match-team-row">

                        <strong>
                          Venue
                        </strong>

                        <span>

                          {
                            match.venue_name ||
                            "Not available"
                          }

                        </span>

                      </div>


                      <div className="match-team-row">

                        <strong>
                          Winner
                        </strong>

                        <span>

                          {
                            match.winner ||
                            "No result"
                          }

                        </span>

                      </div>


                      {match.toss_winner && (

                        <div className="match-team-row">

                          <strong>
                            Toss
                          </strong>

                          <span>

                            {match.toss_winner}

                            {
                              match.toss_decision
                                ? ` - ${match.toss_decision}`
                                : ""
                            }

                          </span>

                        </div>

                      )}


                      <p
                        style={{
                          marginTop: "14px"
                        }}
                      >

                        Click to view full scorecard →

                      </p>

                    </article>

                  )
                )}

              </div>


              {/* PAGINATION */}

              <div
                style={{
                  marginTop: "35px",
                  marginBottom: "20px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "18px",
                  flexWrap: "wrap"
                }}
              >

                <button
                  onClick={
                    goToPreviousPage
                  }
                  disabled={
                    currentPage === 1
                  }
                >

                  ← Previous

                </button>


                <strong>

                  Page {currentPage}
                  {" of "}
                  {totalPages}

                </strong>


                <button
                  onClick={
                    goToNextPage
                  }
                  disabled={
                    currentPage === totalPages
                  }
                >

                  Next →

                </button>

              </div>

            </>

          )}


        </section>


      </main>

    </div>

  );

}


export default MatchArchive;