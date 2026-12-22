
import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Select,
  MenuItem,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  CheckCircle,
  Error,
  Speed,
  Refresh,
  Download,
  Analytics,
} from "@mui/icons-material";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

const cardStyle = {
  background: "linear-gradient(145deg, #17263b, #101c2e)",
  border: "1px solid #263b55",
  borderRadius: "14px",
  color: "#e2e8f0",
  height: "100%",
};

const getStatus = (status) => {
  switch ((status || "").toUpperCase()) {
    case "COMPLETED":
      return "success";
    case "FAILED":
      return "error";
    case "RUNNING":
      return "info";
    case "PENDING":
      return "warning";
    default:
      return "default";
  }
};

const formatDuration = (milliseconds) => {
  if (milliseconds === null || milliseconds === undefined) return "—";

  return milliseconds < 1000
    ? `${milliseconds} ms`
    : `${(milliseconds / 1000).toFixed(2)} sec`;
};

function MigrationAnalytics() {
  const [period, setPeriod] = useState("7 Days");
  const [migrations, setMigrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchMigrations = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/migrations`);

      if (!response.ok) {
        throw new Error(`Failed to fetch migrations (${response.status}).`);
      }

      const data = await response.json();

      setMigrations(Array.isArray(data) ? data : data.content || []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to load migration analytics.");
      setMigrations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMigrations();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const metrics = useMemo(() => {
    const total = migrations.length;

    const successful = migrations.filter(
      (item) => item.status?.toUpperCase() === "COMPLETED"
    ).length;

    const failed = migrations.filter(
      (item) => item.status?.toUpperCase() === "FAILED"
    ).length;

    const durations = migrations
      .filter(
        (item) =>
          item.durationMs !== null &&
          item.durationMs !== undefined &&
          Number.isFinite(Number(item.durationMs))
      )
      .map((item) => Number(item.durationMs));

    const averageDuration =
      durations.length > 0
        ? durations.reduce((sum, value) => sum + value, 0) / durations.length
        : null;

    return {
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      averageDuration,
    };
  }, [migrations]);

  const filteredMigrations = useMemo(() => {
    const now = new Date();

    const days =
      period === "7 Days" ? 7 : period === "30 Days" ? 30 : 90;

    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - days);

    return migrations.filter((item) => {
      if (!item.createdAt) return false;

      const created = new Date(item.createdAt);
      return !Number.isNaN(created.getTime()) && created >= cutoff;
    });
  }, [migrations, period]);

  const activityData = useMemo(() => {
    const days =
      period === "7 Days" ? 7 : period === "30 Days" ? 30 : 90;

    const buckets = Array.from({ length: days }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (days - 1 - index));

      return {
        key: date.toDateString(),
        label:
          days === 7
            ? date.toLocaleDateString("en", { weekday: "short" })
            : date.toLocaleDateString("en", {
                day: "numeric",
                month: "short",
              }),
        value: 0,
      };
    });

    filteredMigrations.forEach((migration) => {
      const date = new Date(migration.createdAt);
      const bucket = buckets.find(
        (item) => item.key === date.toDateString()
      );

      if (bucket) bucket.value += 1;
    });

    return buckets;
  }, [filteredMigrations, period]);

  const handleExport = () => {
    const rows = [
      ["Migration ID", "Migration Name", "Status", "Duration (ms)", "Created At"],
      ...filteredMigrations.map((item) => [
        item.id,
        item.migrationName || "",
        item.status || "",
        item.durationMs ?? "",
        item.createdAt || "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "shadowbase-migration-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const maxActivity = Math.max(
    1,
    ...activityData.map((item) => item.value)
  );

  return (
    <Box sx={{ color: "#e2e8f0", width: "100%" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Migration Analytics
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 1 }}>
            Track actual migration performance and execution trends.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchMigrations}
            disabled={loading}
            sx={{ color: "#38bdf8", borderColor: "#25617d" }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExport}
            disabled={filteredMigrations.length === 0}
            sx={{ bgcolor: "#0284c7" }}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <Chip
          label="LIVE BACKEND DATA"
          size="small"
          sx={{ bgcolor: "#123b30", color: "#4ade80" }}
        />

        <Typography
          variant="caption"
          color="#64748b"
          sx={{ display: "block", mt: 1 }}
        >
          Last refreshed: {lastUpdated?.toLocaleTimeString() || "Not yet refreshed"}
        </Typography>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {[
              {
                title: "Total Migrations",
                value: metrics.total,
                icon: <Analytics />,
                color: "#38bdf8",
              },
              {
                title: "Successful Migrations",
                value: metrics.successful,
                icon: <CheckCircle />,
                color: "#4ade80",
              },
              {
                title: "Failed Migrations",
                value: metrics.failed,
                icon: <Error />,
                color: "#f87171",
              },
              {
                title: "Average Duration",
                value:
                  metrics.averageDuration === null
                    ? "—"
                    : formatDuration(metrics.averageDuration),
                icon: <Speed />,
                color: "#c084fc",
              },
            ].map((metric) => (
              <Grid item xs={12} sm={6} lg={3} key={metric.title}>
                <Card sx={cardStyle}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography color="#94a3b8" variant="body2">
                        {metric.title}
                      </Typography>

                      <Box sx={{ color: metric.color }}>
                        {metric.icon}
                      </Box>
                    </Box>

                    <Typography variant="h4" fontWeight={800} sx={{ mt: 2 }}>
                      {metric.value}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <Card sx={cardStyle}>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 2,
                      mb: 3,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight={700}>
                        Migration Activity
                      </Typography>

                      <Typography variant="body2" color="#94a3b8">
                        Recorded migrations by creation date
                      </Typography>
                    </Box>

                    <FormControl size="small">
                      <Select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        sx={{
                          color: "white",
                          minWidth: 110,
                          ".MuiOutlinedInput-notchedOutline": {
                            borderColor: "#475569",
                          },
                          ".MuiSvgIcon-root": { color: "white" },
                        }}
                      >
                        <MenuItem value="7 Days">7 Days</MenuItem>
                        <MenuItem value="30 Days">30 Days</MenuItem>
                        <MenuItem value="90 Days">90 Days</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  {filteredMigrations.length === 0 ? (
                    <Typography color="#94a3b8" py={5} textAlign="center">
                      No migration records found for this period.
                    </Typography>
                  ) : (
                    <Box
                      sx={{
                        height: 220,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "space-around",
                        gap: 1,
                        px: 1,
                        borderBottom: "1px solid #334155",
                        overflowX: "auto",
                      }}
                    >
                      {activityData.map((item) => (
                        <Box
                          key={item.key}
                          sx={{
                            flex: "1 0 20px",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Typography variant="caption" color="#94a3b8">
                            {item.value || ""}
                          </Typography>

                          <Box
                            sx={{
                              width: "70%",
                              maxWidth: 42,
                              height: `${(item.value / maxActivity) * 85}%`,
                              minHeight: item.value > 0 ? 8 : 2,
                              background:
                                "linear-gradient(180deg, #38bdf8, #0369a1)",
                              borderRadius: "6px 6px 0 0",
                            }}
                          />

                          <Typography variant="caption" color="#94a3b8">
                            {item.label}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={5}>
              <Card sx={cardStyle}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700}>
                    Migration Success Rate
                  </Typography>

                  <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
                    Completed migrations divided by all recorded migrations
                  </Typography>

                  <Typography
                    variant="h3"
                    fontWeight={800}
                    sx={{ color: "#4ade80", mt: 4, mb: 1 }}
                  >
                    {metrics.total > 0
                      ? `${((metrics.successful / metrics.total) * 100).toFixed(1)}%`
                      : "—"}
                  </Typography>

                  <LinearProgress
                    variant="determinate"
                    value={metrics.total > 0
                      ? (metrics.successful / metrics.total) * 100
                      : 0}
                    sx={{
                      height: 12,
                      borderRadius: 10,
                      bgcolor: "#263b55",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#4ade80",
                        borderRadius: 10,
                      },
                    }}
                  />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mt: 3,
                      gap: 1,
                    }}
                  >
                    <Typography color="#4ade80">
                      Successful: {metrics.successful}
                    </Typography>

                    <Typography color="#f87171">
                      Failed: {metrics.failed}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor: "#334155", my: 3 }} />

                  <Typography color="#94a3b8" variant="body2">
                    Total executions
                  </Typography>

                  <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                    {metrics.total}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card sx={cardStyle}>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight={700}>
                        Recent Migration Activity
                      </Typography>

                      <Typography color="#94a3b8" variant="body2">
                        Latest migration execution records
                      </Typography>
                    </Box>

                    <Chip
                      label={`${filteredMigrations.length} Records`}
                      sx={{ bgcolor: "#172c43", color: "#38bdf8" }}
                    />
                  </Box>

                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          {["Migration", "Status", "Duration", "Date"].map(
                            (heading) => (
                              <TableCell
                                key={heading}
                                sx={{
                                  color: "#94a3b8",
                                  borderColor: "#334155",
                                  fontWeight: 700,
                                }}
                              >
                                {heading}
                              </TableCell>
                            )
                          )}
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {[...filteredMigrations]
                          .sort(
                            (a, b) =>
                              new Date(b.createdAt || 0) -
                              new Date(a.createdAt || 0)
                          )
                          .slice(0, 10)
                          .map((item) => (
                            <TableRow key={item.id}>
                              <TableCell
                                sx={{ color: "#e2e8f0", borderColor: "#263b55" }}
                              >
                                {item.migrationName || `Migration ${item.id}`}
                              </TableCell>

                              <TableCell sx={{ borderColor: "#263b55" }}>
                                <Chip
                                  size="small"
                                  label={item.status || "UNKNOWN"}
                                  color={getStatus(item.status)}
                                />
                              </TableCell>

                              <TableCell
                                sx={{ color: "#cbd5e1", borderColor: "#263b55" }}
                              >
                                {formatDuration(item.durationMs)}
                              </TableCell>

                              <TableCell
                                sx={{ color: "#94a3b8", borderColor: "#263b55" }}
                              >
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleString()
                                  : "—"}
                              </TableCell>
                            </TableRow>
                          ))}

                        {filteredMigrations.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={4}
                              align="center"
                              sx={{ color: "#94a3b8", py: 4 }}
                            >
                              No migration records available for this period.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}

export default MigrationAnalytics;
