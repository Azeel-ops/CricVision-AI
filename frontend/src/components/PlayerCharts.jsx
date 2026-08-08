import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

function PlayerCharts({ playerData }) {
  const chartData = [
    { name: "Runs", value: playerData.runs },
    { name: "Fours", value: playerData.fours },
    { name: "Sixes", value: playerData.sixes },
    { name: "Fifties", value: playerData.fifties },
    { name: "Hundreds", value: playerData.hundreds }
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "320px",
        marginTop: "30px"
      }}
    >
      <h3 style={{ marginBottom: "16px" }}>
        Player Performance Chart
      </h3>

      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PlayerCharts;