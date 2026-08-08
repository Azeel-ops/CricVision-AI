import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/dashboard.css";
import { API_BASE_URL } from "../config/api";
function Teams() {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [teamData, setTeamData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/teams`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load teams");
        }

        return response.json();
      })
      .then((data) => {
        setTeams(data);
      })
      .catch(() => {
        setError("Unable to connect to the backend.");
      });
  }, []);

  const getTeamStats = async () => {
    if (!selectedTeam) {
      setError("Please select a team.");
      return;
    }

    try {
      setError("");

      const response = await fetch(
  `${API_BASE_URL}/team/${encodeURIComponent(selectedTeam)}`
)

      if (!response.ok) {
        throw new Error("Unable to load team statistics");
      }

      const data = await response.json();
      setTeamData(data);
    } catch {
      setError("Unable to load team statistics.");
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Topbar />

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Teams</h2>
              <p>Select a team to view its performance details.</p>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="team-controls">
            <select
              value={selectedTeam}
              onChange={(event) => {
                setSelectedTeam(event.target.value);
                setTeamData(null);
              }}
            >
              <option value="">Select a team</option>

              {teams.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>

            <button onClick={getTeamStats}>View Statistics</button>
          </div>

          {teamData && (
            <div className="team-result-grid">
              <div>
                <span>Team</span>
                <strong>{teamData.team}</strong>
              </div>

              <div>
                <span>Played</span>
                <strong>{teamData.matches_played}</strong>
              </div>

              <div>
                <span>Won</span>
                <strong>{teamData.matches_won}</strong>
              </div>

              <div>
                <span>Lost</span>
                <strong>{teamData.matches_lost}</strong>
              </div>

              <div>
                <span>No Result</span>
                <strong>{teamData.no_result}</strong>
              </div>

              <div>
                <span>Win Percentage</span>
                <strong>{teamData.win_percentage}%</strong>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Teams;