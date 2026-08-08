import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

import {
  FaUsers,
  FaUser,
  FaMapMarkerAlt,
  FaTrophy
} from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import StatCard from "../components/StatCard";

import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function Dashboard() {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [venues, setVenues] = useState([]);

  const [totalMatches, setTotalMatches] = useState(0);

  const [selectedTeam, setSelectedTeam] = useState("");
  const [teamData, setTeamData] = useState(null);

  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [headToHead, setHeadToHead] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/teams`).then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load teams");
        }

        return response.json();
      }),

      fetch(`${API_BASE_URL}/players`).then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load players");
        }

        return response.json();
      }),

      fetch(`${API_BASE_URL}/venues`).then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load venues");
        }

        return response.json();
      }),

      fetch(`${API_BASE_URL}/stats`).then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load match statistics");
        }

        return response.json();
      })
    ])
      .then(
        ([
          teamsData,
          playersData,
          venuesData,
          statsData
        ]) => {
          setTeams(Array.isArray(teamsData) ? teamsData : []);
          setPlayers(Array.isArray(playersData) ? playersData : []);
          setVenues(Array.isArray(venuesData) ? venuesData : []);

          setTotalMatches(
            statsData?.total_matches ?? 0
          );
        }
      )
      .catch((requestError) => {
        console.error(requestError);
        setError("Unable to connect to the backend.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);


  const getTeamDetails = async () => {
    if (!selectedTeam) {
      setError("Please select a team.");
      return;
    }

    try {
      setError("");
      setTeamData(null);

      const response = await fetch(
        `${API_BASE_URL}/team/${encodeURIComponent(
          selectedTeam
        )}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load team statistics"
        );
      }

      const data = await response.json();

      setTeamData(data);
    } catch (requestError) {
      console.error(requestError);

      setError(
        "Unable to load team statistics."
      );
    }
  };


  const getHeadToHead = async () => {
    if (!team1 || !team2) {
      setError(
        "Please select both teams."
      );
      return;
    }

    if (team1 === team2) {
      setError(
        "Please select two different teams."
      );
      return;
    }

    try {
      setError("");
      setHeadToHead(null);

      const response = await fetch(
        `${API_BASE_URL}/head-to-head?team1=${encodeURIComponent(
          team1
        )}&team2=${encodeURIComponent(team2)}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load head-to-head statistics"
        );
      }

      const data = await response.json();

      setHeadToHead(data);
    } catch (requestError) {
      console.error(requestError);

      setError(
        "Unable to load head-to-head statistics."
      );
    }
  };


  const chartData = teamData
    ? [
        {
          name: "Played",
          value:
            teamData.matches_played ?? 0
        },
        {
          name: "Won",
          value:
            teamData.matches_won ?? 0
        },
        {
          name: "Lost",
          value:
            teamData.matches_lost ?? 0
        },
        {
          name: "No Result",
          value:
            teamData.no_result ?? 0
        }
      ]
    : [];


  const pieData = teamData
    ? [
        {
          name: "Won",
          value:
            teamData.matches_won ?? 0
        },
        {
          name: "Lost",
          value:
            teamData.matches_lost ?? 0
        },
        {
          name: "No Result",
          value:
            teamData.no_result ?? 0
        }
      ].filter((item) => item.value > 0)
    : [];


  const pieColors = [
    "#22c55e",
    "#ef4444",
    "#f59e0b"
  ];


  return (
    <div className="app-layout">

      <Sidebar />


      <main className="main-content">

        <Topbar />


        <section className="dashboard-header">

          <h1>Dashboard</h1>

          <p>
            Welcome to CricVision AI Analytics
          </p>

        </section>


        {error && (
          <div className="error-message">
            {error}
          </div>
        )}


        {/* SUMMARY CARDS */}

        <section className="stats-grid">

          <StatCard
            title="Total Teams"
            value={
              loading
                ? "..."
                : teams.length
            }
            icon={<FaUsers />}
            subtitle="Available in database"
          />


          <StatCard
            title="Total Players"
            value={
              loading
                ? "..."
                : players.length
            }
            icon={<FaUser />}
            subtitle="Registered players"
          />


          <StatCard
            title="Total Venues"
            value={
              loading
                ? "..."
                : venues.length
            }
            icon={<FaMapMarkerAlt />}
            subtitle="Cricket grounds"
          />


          <StatCard
            title="Historical Matches"
            value={
              loading
                ? "..."
                : totalMatches
            }
            icon={<FaTrophy />}
            subtitle="Loaded match records"
          />

        </section>


        {/* TEAM ANALYTICS */}

        <section className="dashboard-panel">

          <div className="panel-heading">

            <div>

              <h2>
                Team Analytics
              </h2>

              <p>
                Select a team to view its performance.
              </p>

            </div>

          </div>


          <div className="team-controls">

            <select
              value={selectedTeam}
              onChange={(event) => {
                setSelectedTeam(
                  event.target.value
                );

                setTeamData(null);

                setError("");
              }}
            >

              <option value="">
                Select a team
              </option>


              {teams.map((team) => (
                <option
                  key={team}
                  value={team}
                >
                  {team}
                </option>
              ))}

            </select>


            <button
              onClick={getTeamDetails}
            >
              View Statistics
            </button>

          </div>


          {teamData && (
            <>

              <div
                className="panel-heading"
                style={{
                  marginTop: "28px"
                }}
              >

                <div>

                  <h2>
                    {teamData.team ||
                      selectedTeam}
                  </h2>

                  <p>
                    Historical team performance
                  </p>

                </div>

              </div>


              <div className="team-result-grid">

                <div>
                  <span>
                    Matches Played
                  </span>

                  <strong>
                    {teamData.matches_played ??
                      0}
                  </strong>
                </div>


                <div>
                  <span>
                    Matches Won
                  </span>

                  <strong>
                    {teamData.matches_won ??
                      0}
                  </strong>
                </div>


                <div>
                  <span>
                    Matches Lost
                  </span>

                  <strong>
                    {teamData.matches_lost ??
                      0}
                  </strong>
                </div>


                <div>
                  <span>
                    No Result
                  </span>

                  <strong>
                    {teamData.no_result ??
                      0}
                  </strong>
                </div>


                <div>
                  <span>
                    Win Percentage
                  </span>

                  <strong>
                    {teamData.win_percentage ??
                      0}
                    %
                  </strong>
                </div>

              </div>


              {/* TEAM PERFORMANCE CHART */}

              <div
                style={{
                  width: "100%",
                  height: "330px",
                  marginTop: "30px"
                }}
              >

                <h3
                  style={{
                    marginBottom: "15px"
                  }}
                >
                  Team Performance Chart
                </h3>


                <ResponsiveContainer
                  width="100%"
                  height="88%"
                >

                  <BarChart
                    data={chartData}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                    />

                    <YAxis
                      stroke="#94a3b8"
                    />

                    <Tooltip />

                    <Bar
                      dataKey="value"
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>


              {/* WIN LOSS PIE CHART */}

              {pieData.length > 0 && (

                <div
                  style={{
                    width: "100%",
                    height: "330px",
                    marginTop: "30px"
                  }}
                >

                  <h3
                    style={{
                      marginBottom: "10px"
                    }}
                  >
                    Win-Loss Distribution
                  </h3>


                  <ResponsiveContainer
                    width="100%"
                    height="90%"
                  >

                    <PieChart>

                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >

                        {pieData.map(
                          (entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={
                                pieColors[
                                  index %
                                    pieColors.length
                                ]
                              }
                            />
                          )
                        )}

                      </Pie>

                      <Tooltip />

                    </PieChart>

                  </ResponsiveContainer>

                </div>

              )}

            </>
          )}

        </section>


        {/* HEAD TO HEAD */}

        <section className="dashboard-panel">

          <div className="panel-heading">

            <div>

              <h2>
                Head-to-Head Comparison
              </h2>

              <p>
                Select two teams to compare their match performance.
              </p>

            </div>

          </div>


          <div className="team-controls">

            <select
              value={team1}
              onChange={(event) => {
                setTeam1(
                  event.target.value
                );

                setHeadToHead(null);

                setError("");
              }}
            >

              <option value="">
                Select Team 1
              </option>


              {teams.map((team) => (
                <option
                  key={`team1-${team}`}
                  value={team}
                >
                  {team}
                </option>
              ))}

            </select>


            <strong>
              VS
            </strong>


            <select
              value={team2}
              onChange={(event) => {
                setTeam2(
                  event.target.value
                );

                setHeadToHead(null);

                setError("");
              }}
            >

              <option value="">
                Select Team 2
              </option>


              {teams.map((team) => (
                <option
                  key={`team2-${team}`}
                  value={team}
                >
                  {team}
                </option>
              ))}

            </select>


            <button
              onClick={getHeadToHead}
            >
              Compare Teams
            </button>

          </div>


          {headToHead && (

            <div
              className="team-result-grid"
              style={{
                marginTop: "25px"
              }}
            >

              <div>

                <span>
                  Total Matches
                </span>

                <strong>
                  {headToHead.total_matches ??
                    0}
                </strong>

              </div>


              <div>

                <span>
                  {team1} Wins
                </span>

                <strong>
                  {headToHead.team1_wins ??
                    0}
                </strong>

              </div>


              <div>

                <span>
                  {team2} Wins
                </span>

                <strong>
                  {headToHead.team2_wins ??
                    0}
                </strong>

              </div>


              <div>

                <span>
                  No Result
                </span>

                <strong>
                  {headToHead.no_result ??
                    0}
                </strong>

              </div>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}


export default Dashboard;