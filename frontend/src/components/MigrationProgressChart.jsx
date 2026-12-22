
import { Card, CardContent, Typography, Box, Chip } from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const migrationColors = {
  COMPLETED: "#22c55e",
  RUNNING: "#38bdf8",
  PENDING: "#f59e0b",
  FAILED: "#ef4444",
};

function MigrationProgressChart({ data = null }) {
  const isLiveData =
    data !== null && typeof data === "object" && !Array.isArray(data);

  const chartData = isLiveData
    ? ["COMPLETED", "RUNNING", "PENDING", "FAILED"].map((status) => ({
        stage: status.charAt(0) + status.slice(1).toLowerCase(),
        status,
        total: Number(data[status]) || 0,
        color: migrationColors[status],
      }))
    : [];

  const isEmpty =
    !isLiveData || chartData.every((entry) => entry.total === 0);

  const totalMigrations = chartData.reduce(
    (sum, entry) => sum + entry.total,
    0
  );

  return (
    <Card
      sx={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        background: "linear-gradient(145deg, #111c2e, #0b1423)",
        border: "1px solid #263850",
        borderRadius: 3,
        color: "#fff",
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        transition: "0.3s ease",
        "&:hover": {
          borderColor: "#38bdf8",
          transform: "translateY(-3px)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Typography variant="h6" fontWeight="bold">
          Migration Progress
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mt: 0.5,
            mb: 2,
          }}
        >
          <Typography variant="body2" color="#94a3b8">
            Migration status distribution
          </Typography>

          <Chip
            label={isLiveData ? "LIVE DATA" : "WAITING FOR DATA"}
            size="small"
            sx={{
              height: 20,
              color: isLiveData ? "#4ade80" : "#94a3b8",
              backgroundColor: isLiveData
                ? "rgba(74,222,128,0.12)"
                : "rgba(148,163,184,0.12)",
              fontSize: "0.6rem",
            }}
          />
        </Box>

        <Typography
          variant="body2"
          color="#cbd5e1"
          sx={{ mb: 1 }}
        >
          Total migrations: {totalMigrations}
        </Typography>

        <Box sx={{ width: "100%", height: 260, minWidth: 0 }}>
          {isEmpty ? (
            <Box
              sx={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography color="#94a3b8">
                No migration data available
              </Typography>
            </Box>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 25, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#263850"
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  domain={[0, "dataMax + 1"]}
                  stroke="#94a3b8"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="stage"
                  width={100}
                  stroke="#94a3b8"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  formatter={(value) => [value, "Migrations"]}
                  contentStyle={{
                    background: "#111c2e",
                    border: "1px solid #334760",
                    borderRadius: 8,
                    color: "#fff",
                  }}
                />

                <Bar
                  dataKey="total"
                  barSize={17}
                  radius={[0, 6, 6, 0]}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={entry.color}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export default MigrationProgressChart;
