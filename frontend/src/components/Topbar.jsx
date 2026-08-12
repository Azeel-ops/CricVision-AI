import { useState } from "react";
import {
  FaBell,
  FaSearch,
  FaUserCircle,
  FaInfoCircle
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import "../styles/dashboard.css";


function Topbar() {

  const navigate = useNavigate();

  const [searchText, setSearchText] =
    useState("");

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [showProfile, setShowProfile] =
    useState(false);


  // =========================================================
  // SEARCH
  // =========================================================

  const handleSearch = () => {

    const query =
      searchText.trim();

    if (!query) {
      return;
    }


    const teamKeywords = [
      "india",
      "australia",
      "england",
      "pakistan",
      "south africa",
      "new zealand",
      "sri lanka",
      "bangladesh",
      "west indies",
      "afghanistan",

      "chennai super kings",
      "csk",

      "mumbai indians",
      "mi",

      "royal challengers bengaluru",
      "royal challengers bangalore",
      "rcb",

      "kolkata knight riders",
      "kkr",

      "rajasthan royals",
      "rr",

      "sunrisers hyderabad",
      "srh",

      "delhi capitals",
      "dc",

      "punjab kings",
      "pbks",

      "gujarat titans",
      "gt",

      "lucknow super giants",
      "lsg"
    ];


    const lowerQuery =
      query.toLowerCase();


    const looksLikeTeam =
      teamKeywords.some(
        (team) =>
          lowerQuery.includes(team)
      );


    if (looksLikeTeam) {

      navigate(
        `/teams?search=${encodeURIComponent(query)}`
      );

    } else {

      navigate(
        `/players?search=${encodeURIComponent(query)}`
      );

    }

  };


  const handleKeyDown = (event) => {

    if (event.key === "Enter") {
      handleSearch();
    }

  };


  // =========================================================
  // NOTIFICATIONS
  // =========================================================

  const notifications = [

    {
      id: 1,
      title: "Match Archive Ready",
      message:
        "Historical matches and full scorecards are available.",
      action: "/match-archive"
    },

    {
      id: 2,
      title: "AI Analytics Ready",
      message:
        "AI-powered cricket analytics modules are available.",
      action: "/ai-insights"
    },

    {
      id: 3,
      title: "CricVision AI",
      message:
        "Historical cricket data and analytics are connected.",
      action: "/"
    }

  ];


  const toggleNotifications = () => {

    setShowNotifications(
      (current) => !current
    );

    setShowProfile(false);

  };


  const openNotification = (action) => {

    setShowNotifications(false);

    navigate(action);

  };


  // =========================================================
  // PROFILE
  // =========================================================

  const toggleProfile = () => {

    setShowProfile(
      (current) => !current
    );

    setShowNotifications(false);

  };


  const openProfile = () => {

    setShowProfile(false);

    alert(
      "CricVision AI Administrator\n\n" +
      "Role: Project Administrator\n" +
      "Version: 1.0"
    );

  };


  const openProjectInfo = () => {

    setShowProfile(false);

    alert(
      "CricVision AI\n\n" +
      "Historical T20 Analytics and AI Decision Support Platform.\n\n" +
      "Data Source: Cricsheet + PostgreSQL"
    );

  };


  // =========================================================
  // PAGE
  // =========================================================

  return (

    <header className="topbar">


      <div>

        <h1>
          Dashboard
        </h1>

        <p>
          Welcome to CricVision AI Analytics
        </p>

      </div>


      <div className="topbar-actions">


        {/* SEARCH */}

        <div className="search-box">

          <FaSearch
            onClick={handleSearch}
            style={{
              cursor: "pointer"
            }}
          />

          <input
            type="text"
            placeholder="Search teams or players..."
            value={searchText}
            onChange={(event) =>
              setSearchText(
                event.target.value
              )
            }
            onKeyDown={handleKeyDown}
          />

        </div>


        {/* NOTIFICATIONS */}

        <div
          style={{
            position: "relative"
          }}
        >

          <button
            className="notification-button"
            onClick={toggleNotifications}
          >

            <FaBell />

            <span
              style={{
                position: "absolute",
                top: "2px",
                right: "2px",
                minWidth: "16px",
                height: "16px",
                padding: "0 4px",
                borderRadius: "10px",
                background: "red",
                color: "white",
                fontSize: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >

              {notifications.length}

            </span>

          </button>


          {showNotifications && (

            <div
              style={{
                position: "absolute",
                right: 0,
                top: "50px",
                width: "330px",
                background: "#111827",
                border: "1px solid #334155",
                borderRadius: "12px",
                padding: "14px",
                zIndex: 9999,
                boxShadow:
                  "0 10px 30px rgba(0,0,0,0.35)"
              }}
            >

              <strong>
                Notifications
              </strong>


              {notifications.map(
                (notification) => (

                  <div
                    key={notification.id}
                    onClick={() =>
                      openNotification(
                        notification.action
                      )
                    }
                    style={{
                      padding: "12px",
                      marginTop: "10px",
                      borderRadius: "10px",
                      background: "#0f172a",
                      cursor: "pointer"
                    }}
                  >

                    <strong>
                      {notification.title}
                    </strong>

                    <p
                      style={{
                        marginTop: "5px",
                        marginBottom: 0,
                        fontSize: "13px"
                      }}
                    >

                      {notification.message}

                    </p>

                  </div>

                )
              )}

            </div>

          )}

        </div>


        {/* PROFILE */}

        <div
          style={{
            position: "relative"
          }}
        >

          <div
            className="profile"
            onClick={toggleProfile}
            style={{
              cursor: "pointer"
            }}
          >

            <div className="profile-avatar">
              A
            </div>

            <div>

              <strong>
                Azeel
              </strong>

              <span>
                Administrator
              </span>

            </div>

          </div>


          {showProfile && (

            <div
              style={{
                position: "absolute",
                right: 0,
                top: "55px",
                width: "230px",
                background: "#111827",
                border: "1px solid #334155",
                borderRadius: "12px",
                padding: "12px",
                zIndex: 9999,
                boxShadow:
                  "0 10px 30px rgba(0,0,0,0.35)"
              }}
            >

              <div
                onClick={openProfile}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  display: "flex",
                  gap: "10px",
                  alignItems: "center"
                }}
              >

                <FaUserCircle />

                <span>
                  Profile
                </span>

              </div>


              <div
                onClick={openProjectInfo}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  display: "flex",
                  gap: "10px",
                  alignItems: "center"
                }}
              >

                <FaInfoCircle />

                <span>
                  Project Info
                </span>

              </div>

            </div>

          )}

        </div>


      </div>

    </header>

  );

}


export default Topbar;