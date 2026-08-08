import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/dashboard.css";
import { API_BASE_URL } from "../config/api";
function HeadToHead() {
  const [teams, setTeams] = useState([]);
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [result, setResult] = useState(null);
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

  const compareTeams = async () => {
    if (!team1 || !team2) {
      setError("Please select both teams.");
      return;
    }

    if (team1 === team2) {
      setError("Please select two different teams.");
      return;
    }

    try {
      setError("");

      const response = await fetch(
  `${API_BASE_URL}/head-to-head?team1=${encodeURIComponent(
    team1
  )}&team2=${encodeURIComponent(team2)}`
);


      if (!response.ok) {
        throw new Error("Unable to load comparison");
      }

      const data = await response.json();
      setResult(data);
    } catch {
      setError("Unable to load head-to-head details.");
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
              <h2>Head-to-Head Comparison</h2>
              <p>Select two teams and compare their performance.</p>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="head-to-head-controls">
            <select
              value={team1}
              onChange={(event) => {
                setTeam1(event.target.value);
                setResult(null);
              }}
            >
              <option value="">Select Team 1</option>

              {teams.map((team) => (
                <option key={`team1-${team}`} value={team}>
                  {team}
                </option>
              ))}
            </select>

            <span className="versus-text">VS</span>

            <select
              value={team2}
              onChange={(event) => {
                setTeam2(event.target.value);
                setResult(null);
              }}
            >
              <option value="">Select Team 2</option>

              {teams.map((team) => (
                <option key={`team2-${team}`} value={team}>
                  {team}
                </option>
              ))}
            </select>

            <button onClick={compareTeams}>Compare Teams</button>
          </div>

          {result && (
            <div className="head-to-head-result">
              <div className="comparison-team-card">
                <span>{result.team1}</span>
                <strong>{result.team1_wins}</strong>
                <p>Wins</p>
              </div>

              <div className="comparison-summary">
                <span>Total Matches</span>
                <strong>{result.total_matches}</strong>
                <p>No Result: {result.no_result}</p>
              </div>

              <div className="comparison-team-card">
                <span>{result.team2}</span>
                <strong>{result.team2_wins}</strong>
                <p>Wins</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default HeadToHead;