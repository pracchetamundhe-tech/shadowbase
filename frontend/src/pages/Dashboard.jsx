
import { useCallback, useEffect, useState } from "react";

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
  CircularProgress,
} from "@mui/material";

import {
  Storage,
  Refresh,
  Add,
} from "@mui/icons-material";

import {
  getMigrationStatistics,
  getReplayLogs,
  getMigrationErrors,
  checkBackendHealth,
} from "../services/api";


const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
  width: "100%",
  minWidth: 0,
};

const getRows = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.content)) return response.content;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const normalizeStatus = (status) => {
  const value = String(status || "").toUpperCase();

  if (["SUCCESS", "COMPLETED"].includes(value)) return "SUCCESS";
  if (["FAILURE", "FAILED", "ERROR"].includes(value)) return "FAILURE";

  return value;
};

function Dashboard() {
  const [migrationStats, setMigrationStats] = useState(null);
  const [replayLogs, setReplayLogs] = useState(null);
  const [migrationErrors, setMigrationErrors] = useState(null);

  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [apiErrors, setApiErrors] = useState([]);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setApiErrors([]);
    const results = await Promise.allSettled([
      getMigrationStatistics(),
      getReplayLogs(),
      getMigrationErrors(),
      checkBackendHealth(),
    ]);

    const errors = [];

    if (results[0].status === "fulfilled") {
      setMigrationStats(results[0].value || {});
    } else {
      setMigrationStats(null);
      errors.push("Migration statistics could not be loaded.");
    }

    if (results[1].status === "fulfilled") {
      setReplayLogs(getRows(results[1].value));
    } else {
      setReplayLogs(null);
      errors.push("Replay logs could not be loaded.");
    }

    if (results[2].status === "fulfilled") {
      setMigrationErrors(getRows(results[2].value));
    } else {
      setMigrationErrors(null);
      errors.push("Migration errors could not be loaded.");
    }

    if (results[3].status === "fulfilled") {
      setBackendOnline(true);
    } else {
      setBackendOnline(false);
      errors.push("Backend API is not reachable.");
    }

    setApiErrors(errors);
    setLastUpdated(new Date().toLocaleTimeString());
    setLoading(false);
  }, []);

  useEffect(() => {
  const timer = setTimeout(() => {
    loadDashboardData();
  }, 0);

  return () => clearTimeout(timer);
}, [loadDashboardData]);

  // Replay log metrics
  const normalizedLogs = (replayLogs || []).map((item) => ({
    ...item,
    normalizedStatus: normalizeStatus(item.status),
  }));

  const successfulQueries = normalizedLogs.filter(
    (item) => item.normalizedStatus === "SUCCESS"
  ).length;

  const failedQueries = normalizedLogs.filter(
    (item) => item.normalizedStatus === "FAILURE"
  ).length;

  const totalQueries = normalizedLogs.length;

  const errorRate =
    totalQueries > 0
      ? ((failedQueries / totalQueries) * 100).toFixed(1)
      : "0.0";

  // Data for Success vs Failure chart
  const successFailureData =
    replayLogs === null
      ? []
      : [
          { status: "SUCCESS", count: successfulQueries },
          { status: "FAILURE", count: failedQueries },
        ].filter((item) => item.count > 0);

  // Group migration errors by error message
  const errorGroups = (migrationErrors || []).reduce((groups, item) => {
    const message =
      item.error_message ||
      item.errorMessage ||
      item.message ||
      "Unknown error";

    groups[message] = (groups[message] || 0) + 1;
    return groups;
  }, {});

  const errorStatisticsData = Object.entries(errorGroups).map(
    ([error_message, count]) => ({
      error_message,
      count,
    })
  );

  // Group replay logs by hour when timestamps are available
  const activityGroups = (replayLogs || []).reduce((groups, item) => {
    const timestamp =
      item.created_at ||
      item.createdAt ||
      item.timestamp ||
      item.replayTime ||
      item.replayedAt;

    if (!timestamp) return groups;

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) return groups;

    const time = date.toLocaleTimeString([], {
      hour: "2-digit",
      hour12: true,
    });

    groups[time] = (groups[time] || 0) + 1;

    return groups;
  }, {});

  const queryActivityData = Object.entries(activityGroups).map(
    ([time, queries]) => ({
      time,
      queries,
    })
  );

  const metrics = [
    {
      title: "Queries Replayed",
      value:
        replayLogs === null
          ? "—"
          : totalQueries.toLocaleString(),
      detail: "Recent replay log records",
    },
    {
      title: "Error Rate",
      value:
        replayLogs === null
          ? "—"
          : `${errorRate}%`,
      detail:
        replayLogs === null
          ? "Replay data unavailable"
          : `${failedQueries} failed records`,
    },
    {
      title: "Successful Queries",
      value:
        replayLogs === null
          ? "—"
          : successfulQueries.toLocaleString(),
      detail: "Successful replay records",
    },
  ];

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

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={backendOnline ? "Backend Connected" : "Backend Offline"}
            color={backendOnline ? "success" : "error"}
          />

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
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("shadowbase:navigate", {
                  detail: "Environments",
                })
              );
            }}
          >
            New Environment
          </Button>
        </Box>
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
            <Typography color="#94a3b8" variant="body2" fontWeight={700}>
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

              <Chip label="Not verified" size="small" color="warning" />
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
            <Typography color="#94a3b8" variant="body2" fontWeight={700}>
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

              <Chip label="Not verified" size="small" color="warning" />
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
        <Box>
          <Typography variant="h6" fontWeight="bold" color="#e2e8f0">
            Performance Metrics
          </Typography>

          <Typography variant="caption" color="#64748b">
            Last updated: {lastUpdated || "Not loaded yet"}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          size="small"
          startIcon={<Refresh />}
          onClick={loadDashboardData}
          disabled={loading}
          sx={{ color: "#60a5fa", borderColor: "#3b82f6" }}
        >
          {loading ? "Refreshing..." : "Refresh Metrics"}
        </Button>
      </Box>

      {/* API Errors */}
      {apiErrors.length > 0 && (
        <Card sx={{ ...panelStyle, mb: 2, borderColor: "#b45309" }}>
          <CardContent>
            <Typography color="#fbbf24" fontWeight="bold">
              Backend Data Status
            </Typography>

            {apiErrors.map((error) => (
              <Typography key={error} color="#cbd5e1" variant="body2" sx={{ mt: 0.5 }}>
                • {error}
              </Typography>
            ))}
          </CardContent>
        </Card>
      )}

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
                label={replayLogs === null ? "API UNAVAILABLE" : "BACKEND DATA"}
                size="small"
                sx={{
                  mb: 1.5,
                  bgcolor: replayLogs === null
                    ? "rgba(248,113,113,0.12)"
                    : "rgba(74,222,128,0.12)",
                  color: replayLogs === null ? "#f87171" : "#4ade80",
                  border: "1px solid rgba(74,222,128,0.3)",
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
                {loading ? <CircularProgress size={24} /> : metric.value}
              </Typography>

              <Typography variant="caption" color="#64748b">
                {metric.detail}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Migration Statistics */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Migration Statistics
            </Typography>

            <Chip
              label={migrationStats === null ? "API UNAVAILABLE" : "BACKEND DATA"}
              size="small"
              color={migrationStats === null ? "warning" : "success"}
            />
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(4, 1fr)",
              },
              gap: 2,
            }}
          >
            {["PENDING", "RUNNING", "COMPLETED", "FAILED"].map((status) => (
              <Box key={status}>
                <Typography variant="body2" color="#94a3b8">
                  {status}
                </Typography>

                <Typography variant="h5" fontWeight="bold">
                  {loading
                    ? "..."
                    : migrationStats === null
                      ? "—"
                      : Number(migrationStats[status] || 0)}
                </Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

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
          <QueryActivityChart
  data={replayLogs === null ? null : queryActivityData}
/>
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <ErrorRateChart
  data={replayLogs === null ? null : successFailureData}
/>
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <MigrationProgressChart data={null} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <ErrorStatisticsChart data={errorStatisticsData} />
        </Box>
      </Box>

      {/* System Health */}
      <Box sx={{ width: "100%", mb: 3 }}>
        <SystemHealthPanel backendOnline={backendOnline} />
      </Box>
    </Box>
  );
}

export default Dashboard;
