import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { API_BASE_URL } from "../config/api";

import "../styles/dashboard.css";


function LiveMatches() {

  const navigate = useNavigate();

  const [liveMatches, setLiveMatches] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =========================================================
  // EXTRACT MATCH ARRAY
  // Supports Big Balls + old CricLive response
  // =========================================================

  const extractMatches = (json) => {

    if (Array.isArray(json?.data)) {
      return json.data;
    }

    if (Array.isArray(json?.data?.data)) {
      return json.data.data;
    }

    if (Array.isArray(json)) {
      return json;
    }

    return [];
  };


  // =========================================================
  // LOAD MATCHES
  // =========================================================

  const loadMatches = async () => {

    try {

      setLoading(true);
      setError("");


      const [
        liveResponse,
        upcomingResponse,
        recentResponse
      ] = await Promise.all([

        fetch(`${API_BASE_URL}/live-matches`),

        fetch(`${API_BASE_URL}/upcoming-matches`),

        fetch(`${API_BASE_URL}/recent-matches`)

      ]);


      if (
        !liveResponse.ok ||
        !upcomingResponse.ok ||
        !recentResponse.ok
      ) {

        throw new Error(
          "Unable to load match data."
        );

      }


      const liveJson =
        await liveResponse.json();

      const upcomingJson =
        await upcomingResponse.json();

      const recentJson =
        await recentResponse.json();


      setLiveMatches(
        extractMatches(liveJson)
      );

      setUpcomingMatches(
        extractMatches(upcomingJson)
      );

      setRecentMatches(
        extractMatches(recentJson)
      );


    } catch (requestError) {

      console.error(requestError);

      setError(
        "Unable to load match information."
      );


    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    loadMatches();


    // Refresh once every 60 seconds

    const interval =
      setInterval(
        loadMatches,
        60000
      );


    return () =>
      clearInterval(interval);

  }, []);


  // =========================================================
  // GET MATCH ID
  // Big Balls = id
  // CricLive = match_id
  // =========================================================

  const getMatchId = (match) => {

    return (
      match?.id ||
      match?.match_id ||
      null
    );

  };


  // =========================================================
  // GET TEAM NAME
  // =========================================================

  const getTeamName = (team) => {

    if (!team) {
      return "Team";
    }

    if (typeof team === "string") {
      return team;
    }

    return (
      team?.name ||
      team?.full_name ||
      team?.team_name ||
      "Team"
    );

  };


  // =========================================================
  // GET TEAM SCORE
  // =========================================================

  const getHomeScore = (match) => {

    if (
      match?.score?.home !== undefined &&
      match?.score?.home !== null
    ) {
      return match.score.home;
    }

    if (match?.home?.score) {
      return match.home.score;
    }

    if (match?.first_team?.score) {
      return match.first_team.score;
    }

    return "-";

  };


  const getAwayScore = (match) => {

    if (
      match?.score?.away !== undefined &&
      match?.score?.away !== null
    ) {
      return match.score.away;
    }

    if (match?.away?.score) {
      return match.away.score;
    }

    if (match?.second_team?.score) {
      return match.second_team.score;
    }

    return "-";

  };


  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (value) => {

    if (!value) {
      return "";
    }


    try {

      return new Date(value)
        .toLocaleString();

    } catch {

      return value;

    }

  };


  // =========================================================
  // OPEN MATCH DETAILS
  // =========================================================

  const openMatch = (match) => {

    const matchId =
      getMatchId(match);


    if (!matchId) {

      console.error(
        "Match ID missing:",
        match
      );

      return;

    }


    const slug =
      match?.slug ||
      "match";


    navigate(
      `/match/${matchId}/${encodeURIComponent(slug)}`
    );

  };


  // =========================================================
  // MATCH CARD
  // =========================================================

  const renderMatchCard = (
    match,
    type
  ) => {

    const matchId =
      getMatchId(match);


    // Big Balls teams

    const homeTeam =
      match?.home ||
      match?.first_team ||
      {};


    const awayTeam =
      match?.away ||
      match?.second_team ||
      {};


    const homeName =
      getTeamName(homeTeam);


    const awayName =
      getTeamName(awayTeam);


    const homeScore =
      getHomeScore(match);


    const awayScore =
      getAwayScore(match);


    const league =
      match?.league ||
      match?.series_name ||
      match?.series ||
      "Cricket Match";


    const date =
      match?.kickoff_utc ||
      match?.date ||
      match?.start_date ||
      "";


    const status =
      match?.status_detail ||
      match?.state ||
      match?.status ||
      "";


    return (

      <article

        key={
          `${type}-${matchId || Math.random()}`
        }

        className="match-card"

        onClick={() =>
          openMatch(match)
        }

        style={{
          cursor: matchId
            ? "pointer"
            : "default"
        }}

      >


        {/* HEADER */}

        <div className="match-card-header">


          <span
            className={`match-badge ${type}`}
          >

            {
              type === "live"
                ? "LIVE"
                : type === "upcoming"
                ? "UPCOMING"
                : "RECENT"
            }

          </span>


          <span>

            {
              match?.format ||
              match?.match_type ||
              "Cricket"
            }

          </span>


        </div>



        {/* LEAGUE */}

        <h3>
          {league}
        </h3>



        {/* DATE */}

        {
          date &&
          (

            <p className="match-description">

              {formatDate(date)}

            </p>

          )
        }



        {/* HOME TEAM */}

        <div className="match-team-row">


          <strong>
            {homeName}
          </strong>


          {
            type !== "upcoming" &&
            (

              <span>
                {homeScore}
              </span>

            )
          }


        </div>



        {/* AWAY TEAM */}

        <div className="match-team-row">


          <strong>
            {awayName}
          </strong>


          {
            type !== "upcoming" &&
            (

              <span>
                {awayScore}
              </span>

            )
          }


        </div>



        {/* STATUS */}

        <p className="match-status">

          {
            type === "upcoming"
              ? "Scheduled"
              : status
          }

        </p>


      </article>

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


          {/* PAGE HEADING */}

          <div className="panel-heading">


            <div>

              <h2>
                🏏 Match Centre
              </h2>


              <p>

                Live, upcoming and recently
                completed cricket matches.

              </p>

            </div>



            <button

              onClick={loadMatches}

              disabled={loading}

            >

              {
                loading
                  ? "Refreshing..."
                  : "Refresh"
              }

            </button>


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



          {
            loading ? (

              <p>
                Loading match information...
              </p>

            ) : (

              <>


                {/* ===========================================
                    LIVE MATCHES
                =========================================== */}

                <section className="match-section">


                  <h3>
                    🔴 Live Matches
                  </h3>


                  {
                    liveMatches.length === 0 ? (

                      <div className="empty-match-state">

                        <h2>
                          😴 No Live Matches
                        </h2>

                        <p>
                          Please check again later.
                        </p>

                      </div>

                    ) : (

                      <div className="match-grid">

                        {
                          liveMatches.map(
                            (match) =>
                              renderMatchCard(
                                match,
                                "live"
                              )
                          )
                        }

                      </div>

                    )
                  }


                </section>



                {/* ===========================================
                    UPCOMING MATCHES
                =========================================== */}

                <section className="match-section">


                  <h3>
                    📅 Upcoming Matches
                  </h3>


                  {
                    upcomingMatches.length === 0 ? (

                      <p>
                        No upcoming matches available.
                      </p>

                    ) : (

                      <div className="match-grid">

                        {
                          upcomingMatches.map(
                            (match) =>
                              renderMatchCard(
                                match,
                                "upcoming"
                              )
                          )
                        }

                      </div>

                    )
                  }


                </section>



                {/* ===========================================
                    RECENT MATCHES
                =========================================== */}

                <section className="match-section">


                  <h3>
                    📖 Recent Matches
                  </h3>


                  {
                    recentMatches.length === 0 ? (

                      <p>
                        No recent matches available.
                      </p>

                    ) : (

                      <div className="match-grid">

                        {
                          recentMatches.map(
                            (match) =>
                              renderMatchCard(
                                match,
                                "recent"
                              )
                          )
                        }

                      </div>

                    )
                  }


                </section>


              </>

            )
          }


        </section>


      </main>


    </div>

  );

}


export default LiveMatches;