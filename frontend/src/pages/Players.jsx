import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import PlayerCharts from "../components/PlayerCharts";
import PlayerStatCards from "../components/PlayerStatCards";

import "../styles/dashboard.css";

import { API_BASE_URL } from "../config/api";


function Players() {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [playerData, setPlayerData] = useState(null);

  const [scope, setScope] = useState("overall");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    fetch(`${API_BASE_URL}/players`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch players.");
        }

        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setPlayers(data);
        } else if (Array.isArray(data.players)) {
          setPlayers(data.players);
        } else {
          setPlayers([]);
        }
      })
      .catch(() => {
        setError("Unable to connect to backend.");
      });
  }, []);


  const filteredPlayers = players.filter((player) => {
    const playerName =
      typeof player === "string"
        ? player
        : player.player_name || player.name || "";

    return playerName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  });


  const getPlayerDetails = async () => {
    if (!selectedPlayer) {
      setError("Please select a player.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/player/${encodeURIComponent(
          selectedPlayer
        )}?scope=${scope}`
      );

      if (!response.ok) {
        throw new Error();
      }

      const data = await response.json();

      setPlayerData(data);

    } catch {
      setError("Unable to load player details.");
      setPlayerData(null);

    } finally {
      setLoading(false);
    }
  };


  const changeScope = async (newScope) => {
    setScope(newScope);

    if (!selectedPlayer) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/player/${encodeURIComponent(
          selectedPlayer
        )}?scope=${newScope}`
      );

      if (!response.ok) {
        throw new Error();
      }

      const data = await response.json();

      setPlayerData(data);

    } catch {
      setError(
        "Unable to load player statistics for this scope."
      );

      setPlayerData(null);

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

              <h2>
                🏏 Player Analytics
              </h2>

              <p>
                Search and analyse player performance using real
                Cricsheet match data.
              </p>

            </div>

          </div>


          {error && (
            <div className="error-message">
              {error}
            </div>
          )}


          {/* PLAYER SEARCH */}

          <div className="team-controls">

            <input
              type="text"
              placeholder="Search Player..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSelectedPlayer("");
                setPlayerData(null);
              }}
            />


            <select
              value={selectedPlayer}
              onChange={(e) => {
                setSelectedPlayer(e.target.value);
                setPlayerData(null);
              }}
            >

              <option value="">
                Select Player
              </option>


              {filteredPlayers.map((player) => {

                const playerName =
                  typeof player === "string"
                    ? player
                    : player.player_name ||
                      player.name;


                return (
                  <option
                    key={playerName}
                    value={playerName}
                  >
                    {playerName}
                  </option>
                );
              })}

            </select>


            <button
              onClick={getPlayerDetails}
              disabled={loading}
            >
              {
                loading
                  ? "Loading..."
                  : "View Player"
              }
            </button>

          </div>


          {/* PLAYER SCOPE */}

          <div
            style={{
              marginTop: "22px",
              display: "flex",
              gap: "12px",
              alignItems: "center",
              flexWrap: "wrap"
            }}
          >

            <strong>
              Statistics Scope:
            </strong>


            <button
              onClick={() =>
                changeScope("overall")
              }
              disabled={loading}
              style={{
                opacity:
                  scope === "overall"
                    ? 1
                    : 0.65
              }}
            >
              T20 Overall
            </button>


            <button
              onClick={() =>
                changeScope("t20i")
              }
              disabled={loading}
              style={{
                opacity:
                  scope === "t20i"
                    ? 1
                    : 0.65
              }}
            >
              T20 International
            </button>

          </div>


          <p
            style={{
              marginTop: "10px"
            }}
          >
            {
              scope === "overall"
                ? "Showing overall T20 statistics including international, franchise and domestic T20 cricket."
                : "Showing international-team T20 statistics only."
            }
          </p>


          {/* PLAYER DETAILS */}

          {playerData && (
            <>

              <div
                className="panel-heading"
                style={{
                  marginTop: "30px"
                }}
              >

                <div>

                  <h2>
                    {playerData.player}
                  </h2>

                  <p>
                    {
                      scope === "overall"
                        ? "T20 Overall Batting Performance Dashboard"
                        : "T20 International Batting Performance Dashboard"
                    }
                  </p>

                </div>

              </div>


              <PlayerStatCards
                playerData={playerData}
              />


              <PlayerCharts
                playerData={playerData}
              />

            </>
          )}

        </section>

      </main>

    </div>
  );
}


export default Players;