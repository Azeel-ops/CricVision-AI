function PlayerStatCards({ playerData }) {
  const stats = [
    { label: "Matches", value: playerData.matches },
    { label: "Innings", value: playerData.innings },
    { label: "Runs", value: playerData.runs },
    { label: "Highest Score", value: playerData.highest_score },
    { label: "Batting Average", value: playerData.batting_average },
    { label: "Strike Rate", value: playerData.strike_rate },
    { label: "Balls Faced", value: playerData.balls_faced },
    { label: "Fours", value: playerData.fours },
    { label: "Sixes", value: playerData.sixes },
    { label: "50s", value: playerData.fifties },
    { label: "100s", value: playerData.hundreds },
    { label: "Ducks", value: playerData.ducks }
  ];

  return (
    <div className="team-result-grid">
      {stats.map((stat) => (
        <div key={stat.label}>
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
        </div>
      ))}
    </div>
  );
}

export default PlayerStatCards;