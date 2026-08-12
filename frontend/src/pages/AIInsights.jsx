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


  // =========================================================
  // WHAT-IF SIMULATOR
  // =========================================================

  const [target, setTarget] = useState("");
  const [currentScore, setCurrentScore] = useState("");
  const [oversRemaining, setOversRemaining] = useState("");
  const [wicketsInHand, setWicketsInHand] = useState("");

  const [whatIfData, setWhatIfData] = useState(null);
  const [whatIfLoading, setWhatIfLoading] = useState(false);


  // =========================================================
  // FANTASY XI
  // =========================================================

  const [fantasyXI, setFantasyXI] = useState(null);
  const [fantasyLoading, setFantasyLoading] = useState(false);


  // =========================================================
  // BEST PLAYING XI
  // =========================================================

  const [bestXI, setBestXI] = useState(null);
  const [bestXILoading, setBestXILoading] = useState(false);


  // =========================================================
  // AI CHAT
  // =========================================================

  const [chatQuestion, setChatQuestion] = useState("");
  const [chatResponse, setChatResponse] = useState(null);
  const [chatLoading, setChatLoading] = useState(false);


  // =========================================================
  // LOAD TEAMS
  // =========================================================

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


  // =========================================================
  // TEAM VALIDATION
  // =========================================================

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


  // =========================================================
  // MATCH WINNER PREDICTION
  // =========================================================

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


  // =========================================================
  // TEAM STRENGTH ANALYSIS
  // =========================================================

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


  // =========================================================
  // WHAT-IF SIMULATOR
  // =========================================================

  const simulateScenario = async () => {
    if (!validateTeams()) {
      return;
    }

    if (
      target === "" ||
      currentScore === "" ||
      oversRemaining === "" ||
      wicketsInHand === ""
    ) {
      setError(
        "Please enter all What-If Simulator values."
      );
      return;
    }

    try {
      setWhatIfLoading(true);
      setError("");
      setWhatIfData(null);

      const response = await fetch(
        `${API_BASE_URL}/what-if?batting_team=${encodeURIComponent(
          team1
        )}&bowling_team=${encodeURIComponent(
          team2
        )}&target=${encodeURIComponent(
          target
        )}&current_score=${encodeURIComponent(
          currentScore
        )}&overs_remaining=${encodeURIComponent(
          oversRemaining
        )}&wickets_in_hand=${encodeURIComponent(
          wicketsInHand
        )}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to simulate scenario."
        );
      }

      const data = await response.json();

      setWhatIfData(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to simulate scenario."
      );

    } finally {
      setWhatIfLoading(false);
    }
  };


  // =========================================================
  // FANTASY XI
  // =========================================================

  const generateFantasyXI = async () => {
    if (!validateTeams()) {
      return;
    }

    try {
      setFantasyLoading(true);
      setError("");
      setFantasyXI(null);

      const response = await fetch(
        `${API_BASE_URL}/ai/fantasy-xi?team1=${encodeURIComponent(
          team1
        )}&team2=${encodeURIComponent(team2)}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to generate Fantasy XI."
        );
      }

      const data = await response.json();

      setFantasyXI(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to generate Fantasy XI."
      );

    } finally {
      setFantasyLoading(false);
    }
  };


  // =========================================================
  // BEST PLAYING XI
  // =========================================================

  const generateBestXI = async (team) => {
    if (!team) {
      setError("Please select a team first.");
      return;
    }

    try {
      setBestXILoading(true);
      setError("");
      setBestXI(null);

      const response = await fetch(
        `${API_BASE_URL}/ai/best-playing-xi?team=${encodeURIComponent(
          team
        )}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to generate Best Playing XI."
        );
      }

      const data = await response.json();

      setBestXI(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to generate Best Playing XI."
      );

    } finally {
      setBestXILoading(false);
    }
  };


  // =========================================================
  // AI CHAT
  // =========================================================

  const askAI = async () => {
    if (!chatQuestion.trim()) {
      setError("Please enter a cricket question.");
      return;
    }

    try {
      setChatLoading(true);
      setError("");
      setChatResponse(null);

      const response = await fetch(
        `${API_BASE_URL}/ai/chat?question=${encodeURIComponent(
          chatQuestion
        )}`
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail ||
          "Unable to get AI response."
        );
      }

      const data = await response.json();

      setChatResponse(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to get AI response."
      );

    } finally {
      setChatLoading(false);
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

              <h2>
                🤖 AI Insights
              </h2>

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


          {/* =================================================
              TEAM SELECTION
          ================================================= */}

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
                setWhatIfData(null);
                setFantasyXI(null);
                setBestXI(null);

                setError("");
              }}
            >

              <option value="">
                Select Team 1 / Batting Team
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
                setWhatIfData(null);
                setFantasyXI(null);
                setBestXI(null);

                setError("");
              }}
            >

              <option value="">
                Select Team 2 / Bowling Team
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


          {/* =================================================
              MATCH WINNER PREDICTION
          ================================================= */}

          <div style={{ marginTop: "35px" }}>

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
              <div style={{ marginTop: "25px" }}>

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

              </div>
            )}

          </div>


          {/* =================================================
              TEAM STRENGTH
          ================================================= */}

          <div style={{ marginTop: "45px" }}>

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
              <div style={{ marginTop: "25px" }}>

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


          {/* =================================================
              WHAT-IF SIMULATOR
          ================================================= */}

          <div style={{ marginTop: "50px" }}>

            <h2>
              🧪 What-If Simulator
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "20px"
              }}
            >
              Change the chase situation and estimate how
              team strength, required run rate and wickets
              affect the predicted outcome.
            </p>


            <div className="team-result-grid">

              <div>

                <span>
                  Target
                </span>

                <input
                  type="number"
                  placeholder="Example: 180"
                  value={target}
                  onChange={(event) =>
                    setTarget(event.target.value)
                  }
                />

              </div>


              <div>

                <span>
                  Current Score
                </span>

                <input
                  type="number"
                  placeholder="Example: 120"
                  value={currentScore}
                  onChange={(event) =>
                    setCurrentScore(event.target.value)
                  }
                />

              </div>


              <div>

                <span>
                  Overs Remaining
                </span>

                <input
                  type="number"
                  step="0.1"
                  placeholder="Example: 6"
                  value={oversRemaining}
                  onChange={(event) =>
                    setOversRemaining(event.target.value)
                  }
                />

              </div>


              <div>

                <span>
                  Wickets In Hand
                </span>

                <input
                  type="number"
                  min="0"
                  max="10"
                  placeholder="Example: 7"
                  value={wicketsInHand}
                  onChange={(event) =>
                    setWicketsInHand(event.target.value)
                  }
                />

              </div>

            </div>


            <button
              onClick={simulateScenario}
              disabled={whatIfLoading}
              style={{
                marginTop: "20px"
              }}
            >
              {
                whatIfLoading
                  ? "Simulating..."
                  : "Simulate Scenario"
              }
            </button>


            {whatIfData && (
              <div style={{ marginTop: "30px" }}>

                <div className="panel-heading">

                  <div>

                    <h2>
                      {whatIfData.batting_team} Win Probability:{" "}
                      {whatIfData.win_probability}%
                    </h2>

                    <p>
                      {whatIfData.situation}
                    </p>

                  </div>

                </div>


                <div className="team-result-grid">

                  <div>
                    <span>
                      Runs Required
                    </span>

                    <strong>
                      {whatIfData.runs_required}
                    </strong>
                  </div>


                  <div>
                    <span>
                      Balls Remaining
                    </span>

                    <strong>
                      {whatIfData.balls_remaining}
                    </strong>
                  </div>


                  <div>
                    <span>
                      Required Run Rate
                    </span>

                    <strong>
                      {whatIfData.required_run_rate}
                    </strong>
                  </div>


                  <div>
                    <span>
                      Wickets In Hand
                    </span>

                    <strong>
                      {whatIfData.wickets_in_hand}
                    </strong>
                  </div>


                  <div>
                    <span>
                      {whatIfData.batting_team} Historical Win Rate
                    </span>

                    <strong>
                      {whatIfData.batting_team_historical_win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      {whatIfData.bowling_team} Historical Win Rate
                    </span>

                    <strong>
                      {whatIfData.bowling_team_historical_win_rate}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      Team Strength Adjustment
                    </span>

                    <strong>
                      {whatIfData.team_strength_adjustment}
                    </strong>
                  </div>


                  <div>
                    <span>
                      Win Probability
                    </span>

                    <strong>
                      {whatIfData.win_probability}%
                    </strong>
                  </div>


                  <div>
                    <span>
                      Loss Probability
                    </span>

                    <strong>
                      {whatIfData.loss_probability}%
                    </strong>
                  </div>

                </div>


                <p
                  style={{
                    marginTop: "18px"
                  }}
                >
                  Model: {whatIfData.model_version}
                </p>

              </div>
            )}

          </div>


          {/* =================================================
              FANTASY XI
          ================================================= */}

          <div style={{ marginTop: "50px" }}>

            <h2>
              🏏 Fantasy XI Generator
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "18px"
              }}
            >
              Generate a balanced XI using real men's T20
              batting and bowling statistics.
            </p>


            <button
              onClick={generateFantasyXI}
              disabled={fantasyLoading}
            >
              {
                fantasyLoading
                  ? "Generating..."
                  : "Generate Fantasy XI"
              }
            </button>


            {fantasyXI && (
              <div style={{ marginTop: "30px" }}>

                <div className="panel-heading">

                  <div>

                    <h2>
                      Fantasy XI
                    </h2>

                    <p>
                      {fantasyXI.team1} vs {fantasyXI.team2}
                    </p>

                    <p>
                      {fantasyXI.scope}
                    </p>

                  </div>

                </div>


                <div className="team-result-grid">

                  <div>
                    <span>Batters</span>
                    <strong>
                      {fantasyXI.role_balance?.batters ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>All-Rounders</span>
                    <strong>
                      {fantasyXI.role_balance?.all_rounders ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>Bowlers</span>
                    <strong>
                      {fantasyXI.role_balance?.bowlers ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>
                      {fantasyXI.team1} Players
                    </span>
                    <strong>
                      {fantasyXI.team1_selected_players}
                    </strong>
                  </div>

                  <div>
                    <span>
                      {fantasyXI.team2} Players
                    </span>
                    <strong>
                      {fantasyXI.team2_selected_players}
                    </strong>
                  </div>

                </div>


                <div style={{ marginTop: "25px" }}>

                  {fantasyXI.fantasy_xi.map(
                    (player, index) => (

                      <div
                        key={`${player.player_name}-${index}`}
                        style={{
                          marginBottom: "14px",
                          padding: "15px",
                          borderRadius: "12px"
                        }}
                      >

                        <h3>
                          {index + 1}. {player.player_name}
                        </h3>

                        <p>
                          Team: {player.team_name}
                        </p>

                        <p>
                          Role: {player.role}
                        </p>

                        <p>
                          Runs: {player.runs}
                          {" | "}
                          Bat Avg: {player.batting_average}
                          {" | "}
                          SR: {player.strike_rate}
                        </p>

                        <p>
                          Wickets: {player.wickets}
                          {" | "}
                          Economy: {player.economy_rate}
                        </p>

                        <strong>
                          Fantasy Score: {player.fantasy_score}
                        </strong>

                      </div>

                    )
                  )}

                </div>

              </div>
            )}

          </div>


          {/* =================================================
              BEST PLAYING XI
          ================================================= */}

          <div style={{ marginTop: "50px" }}>

            <h2>
              ⭐ Best Playing XI
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "18px"
              }}
            >
              Generate the strongest balanced XI for one
              selected team using real batting and bowling
              performance.
            </p>


            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap"
              }}
            >

              <button
                onClick={() => generateBestXI(team1)}
                disabled={bestXILoading || !team1}
              >
                {
                  bestXILoading
                    ? "Generating..."
                    : `Best XI - ${team1 || "Team 1"}`
                }
              </button>


              <button
                onClick={() => generateBestXI(team2)}
                disabled={bestXILoading || !team2}
              >
                {
                  bestXILoading
                    ? "Generating..."
                    : `Best XI - ${team2 || "Team 2"}`
                }
              </button>

            </div>


            {bestXI && (
              <div style={{ marginTop: "30px" }}>

                <div className="panel-heading">

                  <div>

                    <h2>
                      Best Playing XI - {bestXI.team}
                    </h2>

                    <p>
                      {bestXI.scope}
                    </p>

                  </div>

                </div>


                <div className="team-result-grid">

                  <div>
                    <span>Batters</span>
                    <strong>
                      {bestXI.role_balance?.batters ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>All-Rounders</span>
                    <strong>
                      {bestXI.role_balance?.all_rounders ?? 0}
                    </strong>
                  </div>

                  <div>
                    <span>Bowlers</span>
                    <strong>
                      {bestXI.role_balance?.bowlers ?? 0}
                    </strong>
                  </div>

                </div>


                <div style={{ marginTop: "25px" }}>

                  {bestXI.best_playing_xi.map(
                    (player, index) => (

                      <div
                        key={`${player.player_name}-${index}`}
                        style={{
                          marginBottom: "14px",
                          padding: "15px",
                          borderRadius: "12px"
                        }}
                      >

                        <h3>
                          {index + 1}. {player.player_name}
                        </h3>

                        <p>
                          Role: {player.role}
                        </p>

                        <p>
                          Matches: {player.matches}
                          {" | "}
                          Runs: {player.runs}
                          {" | "}
                          SR: {player.strike_rate}
                        </p>

                        <p>
                          Bat Avg: {player.batting_average}
                          {" | "}
                          Wickets: {player.wickets}
                          {" | "}
                          Economy: {player.economy_rate}
                        </p>

                        <strong>
                          Best XI Score: {player.best_xi_score}
                        </strong>

                      </div>

                    )
                  )}

                </div>

              </div>
            )}

          </div>


          {/* =================================================
              AI CHAT ASSISTANT
          ================================================= */}

          <div style={{ marginTop: "50px" }}>

            <h2>
              💬 CricVision AI Chat Assistant
            </h2>

            <p
              style={{
                marginTop: "8px",
                marginBottom: "18px"
              }}
            >
              Ask natural-language cricket questions using
              CricVision's real historical database.
            </p>


            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap"
              }}
            >

              <input
                type="text"
                value={chatQuestion}
                placeholder="Example: Show me the stats of MS Dhoni"
                onChange={(event) =>
                  setChatQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    askAI();
                  }
                }}
                style={{
                  flex: "1",
                  minWidth: "280px"
                }}
              />


              <button
                onClick={askAI}
                disabled={chatLoading}
              >
                {
                  chatLoading
                    ? "Thinking..."
                    : "Ask CricVision AI"
                }
              </button>

            </div>


            <div
              style={{
                marginTop: "15px"
              }}
            >

              <p>
                Try:
              </p>

              <p>
                Show me the stats of MS Dhoni
              </p>

              <p>
                What is MS Dhoni strike rate?
              </p>

              <p>
                Compare MS Dhoni and V Kohli
              </p>

              <p>
                Show India vs Australia head-to-head
              </p>

            </div>


            {chatResponse && (
              <div
                style={{
                  marginTop: "25px",
                  padding: "20px",
                  borderRadius: "14px"
                }}
              >

                <h3>
                  🧑 You
                </h3>

                <p>
                  {chatResponse.question}
                </p>


                <h3
                  style={{
                    marginTop: "20px"
                  }}
                >
                  🤖 CricVision AI
                </h3>

                <p>
                  {chatResponse.answer}
                </p>


                {chatResponse.source && (
                  <p
                    style={{
                      marginTop: "15px"
                    }}
                  >
                    Source: {chatResponse.source}
                  </p>
                )}

              </div>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}


export default AIInsights;