import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function AIInsights() {
  const [teams, setTeams] = useState([]);

  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");

  const [prediction, setPrediction] = useState(null);
  const [strengthData, setStrengthData] = useState(null);

  const [predictionLoading, setPredictionLoading] = useState(false);
  const [strengthLoading, setStrengthLoading] = useState(false);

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
        setTeams(
          Array.isArray(data)
            ? data
            : []
        );
      })
      .catch(() => {
        setError("Unable to load teams.");
      });
  }, []);


  const validateTeams = () => {
    if (!team1 || !team2) {
      setError("Please select both teams.");
      return false;
    }

    if (team1 === team2) {
      setError("Please select two different teams.");
      return false;
    }

    return true;
  };


  const predictWinner = async () => {
    if (!validateTeams()) {
      return;
    }

    try {
      setPredictionLoading(true);
      setError("");
      setPrediction(null);

      const response = await fetch(
        `${API_BASE_URL}/ai/match-prediction?team1=${encodeURIComponent(
          team1
        )}&team2=${encodeURIComponent(team2)}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to generate prediction."
        );
      }

      const data = await response.json();

      setPrediction(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to generate prediction."
      );

    } finally {
      setPredictionLoading(false);
    }
  };


  const analyseStrength = async () => {
    if (!validateTeams()) {
      return;
    }

    try {
      setStrengthLoading(true);
      setError("");
      setStrengthData(null);

      const response = await fetch(
        `${API_BASE_URL}/ai/team-strength?team1=${encodeURIComponent(
          team1
        )}&team2=${encodeURIComponent(team2)}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to analyse team strength."
        );
      }

      const data = await response.json();

      setStrengthData(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to analyse team strength."
      );

    } finally {
      setStrengthLoading(false);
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
              <h2>🤖 AI Insights</h2>

              <p>
                Data-driven men's T20 match intelligence
                using CricVision historical analytics.
              </p>
            </div>

          </div>


          {error && (
            <div className="error-message">
              {error}
            </div>
          )}


          {/* TEAM SELECTION */}

          <div
            className="team-controls"
            style={{
              marginTop: "25px"
            }}
          >

            <select
              value={team1}
              onChange={(event) => {
                setTeam1(event.target.value);
                setPrediction(null);
                setStrengthData(null);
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
                setTeam2(event.target.value);
                setPrediction(null);
                setStrengthData(null);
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

          </div>


          {/* MATCH WINNER PREDICTION */}

          <div
            style={{
              marginTop: "35px"
            }}
          >

            <h2>
              🏆 Match Winner Prediction
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "18px"
              }}
            >
              Compare two teams using men's T20 historical
              performance and head-to-head records.
            </p>


            <button
              onClick={predictWinner}
              disabled={predictionLoading}
            >
              {
                predictionLoading
                  ? "Predicting..."
                  : "Predict Winner"
              }
            </button>


            {prediction && (
              <div
                style={{
                  marginTop: "25px"
                }}
              >

                <div className="panel-heading">

                  <div>

                    <h2>
                      Predicted Winner:{" "}
                      {prediction.predicted_winner}
                    </h2>

                    <p>
                      Confidence Difference:{" "}
                      {prediction.confidence_difference}%
                    </p>

                  </div>

                </div>


                <div className="team-result-grid">

                  <div>
                    <span>
                      {prediction.team1} Win Probability
                    </span>

                    <strong>
                      {prediction.team1_probability}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {prediction.team2} Win Probability
                    </span>

                    <strong>
                      {prediction.team2_probability}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {prediction.team1} Historical Win Rate
                    </span>

                    <strong>
                      {prediction.team1_historical_win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {prediction.team2} Historical Win Rate
                    </span>

                    <strong>
                      {prediction.team2_historical_win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      Head-to-Head Matches
                    </span>

                    <strong>
                      {prediction.head_to_head_matches}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {prediction.team1} H2H Wins
                    </span>

                    <strong>
                      {prediction.team1_head_to_head_wins}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {prediction.team2} H2H Wins
                    </span>

                    <strong>
                      {prediction.team2_head_to_head_wins}
                    </strong>
                  </div>

                </div>


                <p
                  style={{
                    marginTop: "18px"
                  }}
                >
                  Version 1.0 uses men's T20 data:
                  60% overall historical performance and
                  40% head-to-head performance.
                </p>

              </div>
            )}

          </div>


          {/* TEAM STRENGTH ANALYSIS */}

          <div
            style={{
              marginTop: "45px"
            }}
          >

            <h2>
              💪 Team Strength Analysis
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "18px"
              }}
            >
              Compare overall men's T20 team performance.
            </p>


            <button
              onClick={analyseStrength}
              disabled={strengthLoading}
            >
              {
                strengthLoading
                  ? "Analysing..."
                  : "Analyse Strength"
              }
            </button>


            {strengthData && (
              <div
                style={{
                  marginTop: "25px"
                }}
              >

                <div className="panel-heading">

                  <div>

                    <h2>
                      Stronger Team:{" "}
                      {strengthData.stronger_team}
                    </h2>

                    <p>
                      Strength Difference:{" "}
                      {strengthData.strength_difference}%
                    </p>

                  </div>

                </div>


                <div className="team-result-grid">

                  <div>
                    <span>
                      {strengthData.team1.name} Matches
                    </span>

                    <strong>
                      {strengthData.team1.matches}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team2.name} Matches
                    </span>

                    <strong>
                      {strengthData.team2.matches}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team1.name} Wins
                    </span>

                    <strong>
                      {strengthData.team1.wins}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team2.name} Wins
                    </span>

                    <strong>
                      {strengthData.team2.wins}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team1.name} Losses
                    </span>

                    <strong>
                      {strengthData.team1.losses}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team2.name} Losses
                    </span>

                    <strong>
                      {strengthData.team2.losses}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team1.name} Win Rate
                    </span>

                    <strong>
                      {strengthData.team1.win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team2.name} Win Rate
                    </span>

                    <strong>
                      {strengthData.team2.win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team1.name} Strength Score
                    </span>

                    <strong>
                      {strengthData.team1.strength_score}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {strengthData.team2.name} Strength Score
                    </span>

                    <strong>
                      {strengthData.team2.strength_score}
                    </strong>
                  </div>

                </div>

              </div>
            )}

          </div>


          {/* FUTURE FEATURES */}

          <div
            style={{
              marginTop: "45px"
            }}
          >

            <h2>
              Future AI Features
            </h2>


            <div
              className="team-result-grid"
              style={{
                marginTop: "20px"
              }}
            >

              <div>
                <span>
                  Fantasy XI Generator
                </span>

                <strong>
                  Coming Soon
                </strong>
              </div>


              <div>
                <span>
                  Best Playing XI
                </span>

                <strong>
                  Coming Soon
                </strong>
              </div>


              <div>
                <span>
                  Player Recommendation
                </span>

                <strong>
                  Coming Soon
                </strong>
              </div>


              <div>
                <span>
                  AI Chat Assistant
                </span>

                <strong>
                  Coming Soon
                </strong>
              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}


export default AIInsights;