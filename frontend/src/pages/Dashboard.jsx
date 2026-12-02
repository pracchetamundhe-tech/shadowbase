
import { useState } from "react";

import QueryActivityChart from "../components/QueryActivityChart";
import ErrorRateChart from "../components/ErrorRateChart";
import MigrationProgressChart from "../components/MigrationProgressChart";
import ErrorStatisticsChart from "../components/ErrorStatisticsChart";
import SystemHealthPanel from "../components/SystemHealthPanel";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
} from "@mui/material";

import {
  Storage,
  Refresh,
  Add,
} from "@mui/icons-material";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
  width: "100%",
  minWidth: 0,
};

function Dashboard() {
  const [queryActivityData] = useState(null);
  const [successFailureData] = useState(null);
  const [migrationProgressData] = useState(null);
  const [errorStatisticsData] = useState(null);

  const [metrics, setMetrics] = useState([
    {
      title: "Queries Replayed",
      value: "1,250",
      detail: "Total queries processed",
    },
    {
      title: "Error Rate",
      value: "2.4%",
      detail: "30 failed queries",
    },
    {
      title: "Successful Queries",
      value: "1,220",
      detail: "Queries executed successfully",
    },
  ]);

  const handleRefreshMetrics = () => {
    setMetrics([
      {
        title: "Queries Replayed",
        value: "1,300",
        detail: "Total queries processed",
      },
      {
        title: "Error Rate",
        value: "2.3%",
        detail: "30 failed queries",
      },
      {
        title: "Successful Queries",
        value: "1,270",
        detail: "Queries executed successfully",
      },
    ]);
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      {/* Dashboard Heading */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{
              fontSize: { xs: "1.7rem", md: "2rem" },
              letterSpacing: "-0.8px",
              background: "linear-gradient(90deg, #ffffff, #93c5fd)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Dashboard
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
            Monitor and safely test your database migrations.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          sx={{
            background: "linear-gradient(90deg, #0284c7, #2563eb)",
            color: "#ffffff",
            textTransform: "none",
            borderRadius: 2,
            px: 2.5,
            py: 1,
            "&:hover": {
              background: "linear-gradient(90deg, #0369a1, #1d4ed8)",
            },
          }}
        >
          New Environment
        </Button>
      </Box>

      {/* Database Environment Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        <Card sx={{ ...panelStyle, minHeight: 155 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography
              color="#94a3b8"
              variant="body2"
              fontWeight={700}
            >
              PRODUCTION DATABASE
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mt: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Storage sx={{ color: "#38bdf8", fontSize: 28 }} />

              <Typography variant="h6" fontWeight={700}>
                MySQL
              </Typography>

              <Chip label="Not connected" size="small" color="warning" />
            </Box>

            <Typography
              variant="caption"
              color="#64748b"
              sx={{ display: "block", mt: 3 }}
            >
              Source database environment
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ ...panelStyle, minHeight: 155 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography
              color="#94a3b8"
              variant="body2"
              fontWeight={700}
            >
              SHADOW DATABASE
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mt: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Storage sx={{ color: "#a78bfa", fontSize: 28 }} />

              <Typography variant="h6" fontWeight={700}>
                MySQL Sandbox
              </Typography>

              <Chip label="Not created" size="small" color="warning" />
            </Box>

            <Typography
              variant="caption"
              color="#64748b"
              sx={{ display: "block", mt: 3 }}
            >
              Isolated migration testing environment
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Performance Metrics Heading */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          mb: 2,
        }}
      >
        <Typography variant="h6" fontWeight="bold" color="#e2e8f0">
          Performance Metrics
        </Typography>

        <Button
          variant="outlined"
          size="small"
          startIcon={<Refresh />}
          onClick={handleRefreshMetrics}
          sx={{ color: "#60a5fa", borderColor: "#3b82f6" }}
        >
          Refresh Metrics
        </Button>
      </Box>

      {/* Performance Metric Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        {metrics.map((metric, index) => (
          <Card
            key={metric.title}
            sx={{
              ...panelStyle,
              transition: "all 0.3s ease",
              "&:hover": {
                borderColor: "#38bdf8",
                transform: "translateY(-4px)",
              },
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Chip
                label="DEMO DATA"
                size="small"
                sx={{
                  mb: 1.5,
                  bgcolor: "rgba(56,189,248,0.12)",
                  color: "#38bdf8",
                  border: "1px solid rgba(56,189,248,0.3)",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                }}
              />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography color="#94a3b8" variant="body2">
                  {metric.title}
                </Typography>

                <Typography
                  sx={{
                    color: ["#60a5fa", "#f87171", "#4ade80"][index],
                    fontSize: 22,
                  }}
                >
                  {["↻", "⚠", "✓"][index]}
                </Typography>
              </Box>

              <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
                {metric.value}
              </Typography>

              <Typography variant="caption" color="#64748b">
                {metric.detail}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Dashboard Charts */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
          alignItems: "stretch",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <QueryActivityChart data={queryActivityData} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <ErrorRateChart data={successFailureData} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <MigrationProgressChart data={migrationProgressData} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <ErrorStatisticsChart data={errorStatisticsData} />
        </Box>
      </Box>

      {/* System Health */}
      <Box sx={{ width: "100%", mb: 3 }}>
        <SystemHealthPanel />
      </Box>
    </Box>
  );
}

export default Dashboard;
