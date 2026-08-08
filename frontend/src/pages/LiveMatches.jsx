import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/api";
function LiveMatches() {
  const navigate = useNavigate();
  const [liveMatches, setLiveMatches] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMatches = async () => {
    try {
      setError("");

      const [liveResponse, recentResponse, upcomingResponse] =
        await Promise.all([
          fetch(`${API_BASE_URL}/live-matches`),
          fetch(`${API_BASE_URL}/recent-matches`),
          fetch(`${API_BASE_URL}/upcoming-matches`),
        ]);

      if (
        !liveResponse.ok ||
        !recentResponse.ok ||
        !upcomingResponse.ok
      ) {
        throw new Error("Unable to load match data");
      }

      const liveData = await liveResponse.json();
      const recentData = await recentResponse.json();
      const upcomingData = await upcomingResponse.json();

      setLiveMatches(liveData.data || []);
      setRecentMatches(recentData.data || []);
      setUpcomingMatches(upcomingData.data || []);
    } catch (requestError) {
      console.error(requestError);
      setError("Unable to load match information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();

    const refreshTimer = setInterval(loadMatches, 60000);

    return () => clearInterval(refreshTimer);
  }, []);

  const renderMatchCard = (match, type) => {
    const firstTeam = match.first_team || {};
    const secondTeam = match.second_team || {};

    return (
      <article
  key={`${type}-${match.match_id}`}
  className="match-card"
  onClick={() =>
    navigate(
      `/match/${match.match_id}/${encodeURIComponent(
        match.slug || "match"
      )}`
    )
  }
  style={{ cursor: "pointer" }}
>
        <div className="match-card-header">
          <span className={`match-badge ${type}`}>
            {type === "live"
              ? "LIVE"
              : type === "upcoming"
              ? "UPCOMING"
              : "RECENT"}
          </span>

          <span>{match.format || "Cricket"}</span>
        </div>

        <h3>{match.series_name || "Cricket Match"}</h3>

        <p className="match-description">
          {match.match_desc || match.state || ""}
        </p>

        <div className="match-team-row">
          <strong>{firstTeam.name || "Team 1"}</strong>
          <span>{firstTeam.score || "-"}</span>
        </div>

        <div className="match-team-row">
          <strong>{secondTeam.name || "Team 2"}</strong>
          <span>{secondTeam.score || "-"}</span>
        </div>

        <p className="match-status">
          {match.status || match.state || "Details unavailable"}
        </p>
      </article>
    );
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Topbar />

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>🏏 Match Centre</h2>
              <p>
                Live, upcoming and recently completed cricket matches.
              </p>
            </div>

            <button
              className="refresh-matches-button"
              onClick={loadMatches}
            >
              Refresh
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <p>Loading match information...</p>
          ) : (
            <>
              <section className="match-section">
                <h3>🔴 Live Matches</h3>

                {liveMatches.length === 0 ? (
                  <div className="empty-match-state">
                    <h2>😴 No Live Matches</h2>
                    <p>Please check again later.</p>
                  </div>
                ) : (
                  <div className="match-grid">
                    {liveMatches.map((match) =>
                      renderMatchCard(match, "live")
                    )}
                  </div>
                )}
              </section>

              <section className="match-section">
                <h3>📅 Upcoming Matches</h3>

                {upcomingMatches.length === 0 ? (
                  <p>No upcoming matches available.</p>
                ) : (
                  <div className="match-grid">
                    {upcomingMatches.map((match) =>
                      renderMatchCard(match, "upcoming")
                    )}
                  </div>
                )}
              </section>

              <section className="match-section">
                <h3>📖 Recent Matches</h3>

                {recentMatches.length === 0 ? (
                  <p>No recent matches available.</p>
                ) : (
                  <div className="match-grid">
                    {recentMatches.map((match) =>
                      renderMatchCard(match, "recent")
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default LiveMatches;