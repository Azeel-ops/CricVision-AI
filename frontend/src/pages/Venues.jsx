import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";
import "../styles/dashboard.css";

function Venues() {
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [venueData, setVenueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/venues`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load venues");
        }

        return response.json();
      })
      .then((data) => {
        setVenues(data);
      })
      .catch(() => {
        setError("Unable to connect to the backend.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const getVenueDetails = async () => {
    if (!selectedVenue) {
      setError("Please select a venue.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setVenueData(null);

      const response = await fetch(
        `${API_BASE_URL}/venue/${encodeURIComponent(selectedVenue)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load venue details.");
      }

      const data = await response.json();
      setVenueData(data);
    } catch {
      setError("Unable to load venue details.");
    } finally {
      setLoading(false);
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
              <h2>Venue Analytics</h2>
              <p>
                Select a cricket venue to view statistics calculated from real
                match data.
              </p>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="team-controls">
            <select
              value={selectedVenue}
              onChange={(event) => {
                setSelectedVenue(event.target.value);
                setVenueData(null);
                setError("");
              }}
            >
              <option value="">Select a venue</option>

              {venues.map((venue) => (
                <option key={venue} value={venue}>
                  {venue}
                </option>
              ))}
            </select>

            <button
              onClick={getVenueDetails}
              disabled={loading || !selectedVenue}
            >
              {loading ? "Loading..." : "View Venue"}
            </button>
          </div>

          {venueData && (
            <>
              <div
                className="panel-heading"
                style={{ marginTop: "28px" }}
              >
                <div>
                  <h2>{venueData.venue}</h2>
                  <p>Historical venue performance from Cricsheet match data.</p>
                </div>
              </div>

              <div className="team-result-grid">
                <div>
                  <span>Matches</span>
                  <strong>{venueData.matches}</strong>
                </div>

                <div>
                  <span>Average 1st Innings Score</span>
                  <strong>{venueData.average_first_innings_score}</strong>
                </div>

                <div>
                  <span>Highest Total</span>
                  <strong>{venueData.highest_total}</strong>
                </div>

                <div>
                  <span>Lowest Total</span>
                  <strong>{venueData.lowest_total}</strong>
                </div>

                <div>
                  <span>Teams Played</span>
                  <strong>{venueData.teams_played}</strong>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Venues;