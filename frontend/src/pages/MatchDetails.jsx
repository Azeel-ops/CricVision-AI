import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/dashboard.css";
import { API_BASE_URL } from "../config/api";
function MatchDetails() {
  const { matchId, slug } = useParams();
  const navigate = useNavigate();

  const [matchData, setMatchData] = useState(null);
  const [matchFacts, setMatchFacts] = useState(null);
  const [intelligence, setIntelligence] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMatchDetails = async () => {
     try {
    if (!matchData) {
        setLoading(true);
    }

    setError("");

        const [
  scorecardResponse,
  factsResponse,
  intelligenceResponse,
] = await Promise.all([
  fetch(
    `${API_BASE_URL}/live-scorecard/${matchId}/${encodeURIComponent(
      slug
    )}`
  ),
  fetch(
    `${API_BASE_URL}/match-facts/${matchId}/${encodeURIComponent(
      slug
    )}`
  ),
  fetch(
    `${API_BASE_URL}/match-intelligence/${matchId}/${encodeURIComponent(
      slug
    )}`
  ),
]);

if (
  !scorecardResponse.ok ||
  !factsResponse.ok ||
  !intelligenceResponse.ok
) {
  throw new Error("Unable to load match details");
}

const scorecardResult = await scorecardResponse.json();
const factsResult = await factsResponse.json();
const intelligenceResult = await intelligenceResponse.json();
if (!scorecardResult.success) {
  throw new Error(
    scorecardResult.message || "Scorecard unavailable"
  );
}

setMatchData(scorecardResult.data || scorecardResult);
setMatchFacts(factsResult.data || factsResult);
setIntelligence(
  intelligenceResult.data || intelligenceResult
);
setLastUpdated(new Date());
      } catch (requestError) {
        console.error(requestError);
        setError("Unable to load match details.");
      } finally {
        setLoading(false);
      }
    };

    loadMatchDetails();

const refreshTimer = setInterval(() => {
  loadMatchDetails();
}, 15000);

return () => clearInterval(refreshTimer);
}, [matchId, slug]);

  const header = matchData?.match_header || {};
  const factsInfo = matchFacts?.match_info || {};
const venueDetails = matchFacts?.venue_details || {};

const seriesInfo = matchFacts?.series || {};

const seriesName =
  factsInfo.series_name ||
  seriesInfo.name ||
  header.series_name ||
  "Not available";

const ground =
  venueDetails.ground ||
  factsInfo.ground ||
  "Not available";

const city =
  venueDetails.city ||
  factsInfo.city ||
  "Not available";

const umpires =
    factsInfo.umpires ||
    "Not available";

const referee =
    factsInfo.referee ||
    factsInfo.match_referee ||
    "Not available";
const venue =
  header.venue ||
  factsInfo.venue ||
  venueDetails.ground ||
  "Not available";
  const innings = matchData?.innings || [];
const live = matchData?.live || {};
const striker = live?.batter_striker || {};
const nonStriker = live?.batter_non_striker || {};
const bowler = live?.bowler_striker || {};
const nonStrikerBowler = live?.bowler_non_striker || {};
const partnership = live?.partnership || {};
const currentInnings = innings[innings.length - 1] || {};

const currentScore = intelligence?.current_score ?? 0;
const target = intelligence?.target;
const runsNeeded = intelligence?.runs_needed;
const oversRemaining = intelligence?.overs_remaining;
const requiredRunRate = intelligence?.required_run_rate;
const wicketsRemaining = intelligence?.wickets_remaining;
const matchState = intelligence?.match_state;
const pressure = intelligence?.pressure;
const prediction = intelligence?.prediction;
const currentRunRate = intelligence?.current_run_rate;

const aiInsight =
  matchState === "COMPLETED"
    ? prediction || "Match completed."
    : `${prediction || "Analysis unavailable"}

Pressure: ${pressure || "-"}

Required Run Rate: ${requiredRunRate ?? "-"}

Current Run Rate: ${currentRunRate ?? "-"}`;
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Topbar />

        <button
          className="match-back-button"
          onClick={() => navigate("/live-matches")}
        >
          ← Back to Match Centre
        </button>

        {loading && (
          <section className="dashboard-panel">
            <p>Loading match details...</p>
          </section>
        )}

        {error && <div className="error-message">{error}</div>}

        {!loading && !error && matchData && (
          <>
            <section className="dashboard-panel match-header-panel">
              <div className="match-title-row">
                <div>
                  <span className="match-format-badge">
                    {header.format || "Cricket"}
                  </span>

                  <h1>{header.description || "Match Details"}</h1>

                  <p className="match-current-status">
                    {header.status || header.state || "Status unavailable"}
                  </p>
                </div>

                <div
                  className={
                    header.complete
                      ? "match-state completed"
                      : "match-state live"
                  }
                >
                  {header.complete ? "COMPLETED" : "IN PROGRESS"}
                </div>
              </div>

              <div className="match-information-grid">
                <div>
                  <span>Match ID</span>
                  <strong>{header.match_id || matchId}</strong>
                </div>

                <div>
                  <span>Format</span>
                  <strong>{header.format || "-"}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{header.state || "-"}</strong>
                </div>

                <div>
                  <span>Venue</span>
                <strong>{venue}</strong>
                </div>
              </div>

              {header.toss && (
                <div className="match-toss-box">
                  <span>Toss</span>
                  <strong>{header.toss}</strong>
                </div>
              )}
            </section>
<section className="dashboard-panel match-info-panel">
  <div className="panel-heading">
    <div>
      <h2>📍 Match Information</h2>
      <p>Series, venue and match officials.</p>
    </div>
  </div>

  <div className="match-information-grid">
    <div>
      <span>Series</span>
      <strong>{seriesName}</strong>
    </div>

    <div>
      <span>Venue</span>
      <strong>{venue}</strong>
    </div>

    <div>
      <span>Ground</span>
      <strong>{ground}</strong>
    </div>

    <div>
      <span>City</span>
      <strong>{city}</strong>
    </div>

    <div>
      <span>Umpires</span>
      <strong>{umpires}</strong>
    </div>

    <div>
      <span>Match Referee</span>
      <strong>{referee}</strong>
    </div>
  </div>
</section>
            <section className="dashboard-panel match-innings-panel">
              <div className="panel-heading">
                <div>
                  <h2>Innings Summary</h2>
                  <p>Current match scores and innings details.</p>
                </div>
              </div>

              {innings.length === 0 ? (
                <div className="empty-match-state">
                  <h3>No innings information available</h3>
                </div>
              ) : (
                <div className="innings-grid">
                  {innings.map((inning, index) => (
                    <article
                      className="innings-card"
                      key={inning.innings_id || index}
                    >
                      <div className="innings-card-header">
                        <span>
                          {inning.innings_name ||
                            `${index + 1}${getOrdinalSuffix(index + 1)} Innings`}
                        </span>

                        <span>{inning.bat_team || "Team"}</span>
                      </div>

                      <div className="innings-score">
                        <strong>
                          {inning.score ?? "-"}
                          {inning.wickets !== undefined
                            ? `/${inning.wickets}`
                            : ""}
                        </strong>

                        <span>
                          {inning.overs !== undefined
                            ? `${inning.overs} overs`
                            : ""}
                        </span>
                      </div>

                      <div className="innings-details-grid">
                        <div>
                          <span>Batting Team</span>
                          <strong>{inning.bat_team || "-"}</strong>
                        </div>

                        <div>
                          <span>Score</span>
                          <strong>{inning.score ?? "-"}</strong>
                        </div>

                        <div>
                          <span>Wickets</span>
                          <strong>{inning.wickets ?? "-"}</strong>
                        </div>

                        <div>
                          <span>Overs</span>
                          <strong>{inning.overs ?? "-"}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
            {live && Object.keys(live).length > 0 && (
  <section className="dashboard-panel live-score-panel">
    <div className="panel-heading">
      <div>
        <h2>Live Match Situation</h2>
        <p>Current batters, bowlers and match progress.</p>
      </div>
    </div>

    <div className="live-score-grid">
      <div className="live-score-main">
        <span>Current Score</span>
        <strong>
  {currentInnings.score ?? "-"}
  {currentInnings.wickets !== undefined
    ? `/${currentInnings.wickets}`
    : ""}
</strong>
        <p>{live.status || header.status || ""}</p>
      </div>

      <div>
        <span>Target</span>
        <strong>{target ?? "-"}</strong>
      </div>

      <div>
        <span>Runs Needed</span>
        <strong>
  {matchState === "COMPLETED"
    ? "-"
    : runsNeeded ?? "-"}
</strong>
      </div>

      <div>
        <span>Overs Remaining</span>
        <strong>
  {matchState === "COMPLETED"
    ? "-"
    : oversRemaining ?? "-"}
</strong>
      </div>
<div>
  <span>Current Run Rate</span>
  <strong>{currentRunRate ?? "-"}</strong>
</div>

<div>
  <span>Required Run Rate</span>
  <strong>
    {matchState === "COMPLETED"
      ? "-"
      : requiredRunRate ?? "-"}
  </strong>
</div>

<div>
  <span>Pressure</span>
  <strong>{pressure}</strong>
</div>
      <div>
        <span>Partnership</span>
        <strong>{partnership.runs ?? "-"} runs</strong>
      </div>

      <div>
        <span>Last Wicket</span>
        <strong>{live.last_wicket || "-"}</strong>
      </div>
    </div>

    <h3 className="scorecard-subheading">Current Batters</h3>

    <div className="scorecard-table-wrapper">
      <table className="scorecard-table">
        <thead>
          <tr>
            <th>Batter</th>
            <th>Runs</th>
            <th>Balls</th>
            <th>4s</th>
            <th>6s</th>
            <th>Strike Rate</th>
          </tr>
        </thead>

        <tbody>
          {[striker, nonStriker].map((player, index) => (
            <tr key={player.id || index}>
              <td>{player.name || "-"}</td>
              <td>{player.runs ?? "-"}</td>
              <td>{player.balls ?? "-"}</td>
              <td>{player.fours ?? "-"}</td>
              <td>{player.sixes ?? "-"}</td>
              <td>{player.strike_rate ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h3 className="scorecard-subheading">Current Bowlers</h3>

<div className="scorecard-table-wrapper">
  <table className="scorecard-table">
    <thead>
      <tr>
        <th>Bowler</th>
        <th>Overs</th>
        <th>Maidens</th>
        <th>Runs</th>
        <th>Wickets</th>
        <th>Economy</th>
      </tr>
    </thead>

    <tbody>
      <tr>
        <td>{live?.bowler_striker?.name || "-"}</td>
        <td>{live?.bowler_striker?.overs ?? "-"}</td>
        <td>{live?.bowler_striker?.maidens ?? "-"}</td>
        <td>{live?.bowler_striker?.runs ?? "-"}</td>
        <td>{live?.bowler_striker?.wickets ?? "-"}</td>
        <td>{live?.bowler_striker?.economy ?? "-"}</td>
      </tr>

      <tr>
        <td>{live?.bowler_non_striker?.name || "-"}</td>
        <td>{live?.bowler_non_striker?.overs ?? "-"}</td>
        <td>{live?.bowler_non_striker?.maidens ?? "-"}</td>
        <td>{live?.bowler_non_striker?.runs ?? "-"}</td>
        <td>{live?.bowler_non_striker?.wickets ?? "-"}</td>
        <td>{live?.bowler_non_striker?.economy ?? "-"}</td>
      </tr>
    </tbody>
  </table>
</div>
  </section>
)}
<section className="dashboard-panel ai-insight-panel">
  <div className="panel-heading">
    <div>
      <h2>🤖 CricVision AI Insight</h2>
      <p>Automated analysis based on the current match situation.</p>
    </div>
  </div>

  <div className="ai-insight-box">
    <strong>{aiInsight}</strong>
  </div>
</section>
          </>
        )}
      </main>
    </div>
  );
}

function getOrdinalSuffix(number) {
  if (number === 1) return "st";
  if (number === 2) return "nd";
  if (number === 3) return "rd";
  return "th";
}

export default MatchDetails;