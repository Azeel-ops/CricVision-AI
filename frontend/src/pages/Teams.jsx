import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import "../styles/dashboard.css";

import { API_BASE_URL } from "../config/api";


function Teams() {

  const [searchParams] = useSearchParams();

  const [teams, setTeams] = useState([]);

  const [selectedTeam, setSelectedTeam] =
    useState("");

  const [searchTerm, setSearchTerm] =
    useState("");

  const [teamData, setTeamData] =
    useState(null);

  const [error, setError] =
    useState("");


  // =========================================================
  // READ SEARCH FROM TOPBAR URL
  // =========================================================

  useEffect(() => {

    const query =
      searchParams.get("search");

    if (query) {

      setSearchTerm(query);

      setSelectedTeam("");

      setTeamData(null);

    }

  }, [searchParams]);


  // =========================================================
  // LOAD TEAMS
  // =========================================================

  useEffect(() => {

    fetch(
      `${API_BASE_URL}/teams`
    )

      .then((response) => {

        if (!response.ok) {

          throw new Error(
            "Unable to load teams"
          );

        }

        return response.json();

      })

      .then((data) => {

        if (Array.isArray(data)) {

          setTeams(data);

        }

        else if (
          Array.isArray(data.teams)
        ) {

          setTeams(data.teams);

        }

        else {

          setTeams([]);

        }

      })

      .catch(() => {

        setError(
          "Unable to connect to the backend."
        );

      });

  }, []);


  // =========================================================
  // FILTER TEAMS
  // =========================================================

  const filteredTeams =
    teams.filter((team) => {

      const teamName =
        typeof team === "string"
          ? team
          : team.team_name ||
            team.name ||
            "";

      return teamName
        .toLowerCase()
        .includes(
          searchTerm.toLowerCase()
        );

    });


  // =========================================================
  // GET TEAM STATISTICS
  // =========================================================

  const getTeamStats =
    async () => {

      if (!selectedTeam) {

        setError(
          "Please select a team."
        );

        return;

      }


      try {

        setError("");


        const response =
          await fetch(

            `${API_BASE_URL}/team/${encodeURIComponent(
              selectedTeam
            )}`

          );


        if (!response.ok) {

          throw new Error(
            "Unable to load team statistics."
          );

        }


        const data =
          await response.json();


        setTeamData(data);


      }

      catch (requestError) {

        setError(
          requestError.message ||
          "Unable to load team statistics."
        );

        setTeamData(null);

      }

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
                👥 Teams
              </h2>

              <p>
                Select a team to view its
                performance details.
              </p>

            </div>

          </div>


          {/* ERROR */}

          {
            error &&
            (

              <div className="error-message">

                {error}

              </div>

            )
          }


          {/* SEARCH + TEAM SELECT */}

          <div className="team-controls">


            <input

              type="text"

              placeholder="Search Team..."

              value={searchTerm}

              onChange={(event) => {

                setSearchTerm(
                  event.target.value
                );

                setSelectedTeam("");

                setTeamData(null);

              }}

            />


            <select

              value={selectedTeam}

              onChange={(event) => {

                setSelectedTeam(
                  event.target.value
                );

                setTeamData(null);

              }}

            >


              <option value="">

                Select a team

              </option>


              {
                filteredTeams.map(
                  (team) => {

                    const teamName =
                      typeof team === "string"
                        ? team
                        : team.team_name ||
                          team.name;


                    return (

                      <option

                        key={teamName}

                        value={teamName}

                      >

                        {teamName}

                      </option>

                    );

                  }
                )
              }


            </select>


            <button
              onClick={getTeamStats}
            >

              View Statistics

            </button>


          </div>


          {/* TEAM RESULTS */}

          {
            teamData &&
            (

              <div
                className="team-result-grid"
                style={{
                  marginTop: "30px"
                }}
              >


                <div>

                  <span>
                    Team
                  </span>

                  <strong>

                    {
                      teamData.team ||
                      selectedTeam
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Played
                  </span>

                  <strong>

                    {
                      teamData.matches_played ??
                      0
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Won
                  </span>

                  <strong>

                    {
                      teamData.matches_won ??
                      0
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Lost
                  </span>

                  <strong>

                    {
                      teamData.matches_lost ??
                      0
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    No Result
                  </span>

                  <strong>

                    {
                      teamData.no_result ??
                      0
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Win Percentage
                  </span>

                  <strong>

                    {
                      teamData.win_percentage ??
                      0
                    }%

                  </strong>

                </div>


              </div>

            )
          }


        </section>


      </main>


    </div>

  );

}


export default Teams;