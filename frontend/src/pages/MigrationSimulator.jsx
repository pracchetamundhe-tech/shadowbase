
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  PlayArrow,
  Refresh,
  Science,
} from "@mui/icons-material";

import { getMigrations, apiRequest } from "../services/api";

const initialSteps = [
  {
    id: 1,
    title: "Migration Script Validation",
    description: "Check the selected migration for safety issues.",
    status: "PENDING",
  },
  {
    id: 2,
    title: "Shadow Database Preparation",
    description: "Verify that the shadow database is accessible.",
    status: "PENDING",
  },
  {
    id: 3,
    title: "Query Traffic Replay",
    description: "Check whether query traffic replay is available.",
    status: "PENDING",
  },
  {
    id: 4,
    title: "Schema Compatibility Check",
    description: "Inspect differences between production and shadow schemas.",
    status: "PENDING",
  },
  {
    id: 5,
    title: "Final Migration Assessment",
    description: "Calculate the result from the actual checks.",
    status: "PENDING",
  },
];

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #101a2b)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

const statusColor = (status) => {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "FAILED":
      return "error";
    case "UNAVAILABLE":
      return "warning";
    case "RUNNING":
      return "info";
    case "PENDING":
      return "error";
    default:
      return "default";
  }
};

const statusBackground = (status) => {
  switch (status) {
    case "COMPLETED":
      return "rgba(46, 125, 50, 0.10)";
    case "FAILED":
      return "rgba(211, 47, 47, 0.10)";
    case "UNAVAILABLE":
      return "rgba(237, 108, 2, 0.10)";
    case "RUNNING":
      return "rgba(2, 136, 209, 0.10)";
    case "PENDING":
      return "rgba(211, 47, 47, 0.10)";
    default:
      return "rgba(255,255,255,0.025)";
  }
};

export default function MigrationSimulator() {
  const [migrations, setMigrations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [steps, setSteps] = useState(initialSteps);
  const [loadingMigrations, setLoadingMigrations] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [details, setDetails] = useState({});

  const fetchMigrations = async () => {
    setLoadingMigrations(true);
    setError("");

    try {
      const data = await getMigrations();

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : [];

      setMigrations(records);

      if (records.length > 0) {
        setSelectedId((current) => {
          if (
            current &&
            records.some((item) => String(item.id) === String(current))
          ) {
            return current;
          }

          return String(records[0].id);
        });
      } else {
        setSelectedId("");
      }
    } catch (err) {
      setError(err.message || "Unable to load migrations.");
    } finally {
      setLoadingMigrations(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMigrations();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const updateStep = (id, status, message) => {
    setSteps((current) =>
      current.map((step) =>
        step.id === id ? { ...step, status } : step
      )
    );

    if (message) {
      setDetails((current) => ({
        ...current,
        [id]: message,
      }));
    }
  };

  const resetSimulation = () => {
    setSteps(initialSteps.map((step) => ({ ...step })));
    setDetails({});
    setResult("");
    setError("");
  };

  const runSimulation = async () => {
    if (!selectedId || running) return;

    setRunning(true);
    setError("");
    setResult("");
    setDetails({});
    setSteps(initialSteps.map((step) => ({ ...step, status: "PENDING" })));

    let safetyData = null;
    let safetyPassed = false;
    let databaseConnected = false;

    try {
      updateStep(1, "RUNNING");

      try {
        safetyData = await apiRequest(
          `/api/migrations/${encodeURIComponent(selectedId)}/safety-check`,
          { method: "POST" }
        );

        const checks = safetyData.checks || [];
        const failedChecks = checks.filter(
          (check) => check.status === "FAILED"
        );

        safetyPassed =
          safetyData.overallStatus !== "FAILED" &&
          failedChecks.length === 0;

        updateStep(
          1,
          safetyPassed ? "COMPLETED" : "FAILED",
          safetyPassed
            ? `${checks.length} safety checks evaluated.`
            : `${failedChecks.length} safety check(s) failed.`
        );
      } catch (err) {
        updateStep(1, "FAILED", err.message);
      }

      updateStep(2, "RUNNING");

      try {
        const environmentData = await apiRequest(
          "/api/environments/status"
        );

        databaseConnected =
          environmentData.shadowDatabase?.status === "CONNECTED";

        updateStep(
          2,
          databaseConnected ? "COMPLETED" : "FAILED",
          databaseConnected
            ? "Shadow database is connected."
            : "Shadow database is not connected."
        );
      } catch (err) {
        updateStep(2, "FAILED", err.message);
      }

      updateStep(
        3,
        "UNAVAILABLE",
        "Traffic replay is not verified because Kafka integration is not available yet."
      );

      const differences = safetyData?.schemaDifferences || [];

      if (safetyData) {
        updateStep(
          4,
          safetyPassed ? "COMPLETED" : "FAILED",
          `${differences.length} schema difference(s) detected.`
        );
      } else {
        updateStep(
          4,
          "UNAVAILABLE",
          "Schema comparison could not run because the safety check failed."
        );
      }

      const hasFailure = !safetyPassed || !databaseConnected;

      if (hasFailure) {
        updateStep(
          5,
          "FAILED",
          "One or more required checks failed. Do not treat this migration as ready."
        );
        setResult("FAILED");
      } else {
        updateStep(
          5,
          "UNAVAILABLE",
          "Basic checks passed, but traffic replay is unavailable. Full simulation is incomplete."
        );
        setResult("INCOMPLETE");
      }
    } catch (err) {
      setError(err.message || "Simulation could not be completed.");
      setResult("FAILED");
      updateStep(5, "FAILED", err.message);
    } finally {
      setRunning(false);
    }
  };

  const completedCount = steps.filter(
    (step) => step.status === "COMPLETED"
  ).length;

  const failedCount = steps.filter(
    (step) => step.status === "FAILED"
  ).length;

  const unavailableCount = steps.filter(
    (step) => step.status === "UNAVAILABLE"
  ).length;

  const processedCount = completedCount + failedCount + unavailableCount;

  const progress = (processedCount / steps.length) * 100;

  const selectedMigration = migrations.find(
    (migration) => String(migration.id) === String(selectedId)
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, color: "#fff" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Migration Simulator
          </Typography>
          <Typography color="gray" mt={0.7}>
            Evaluate migration safety and compatibility before deployment.
          </Typography>
        </Box>

        <Chip
          icon={<Science />}
          label="Shadow Database"
          color="info"
          variant="outlined"
          sx={{
            fontWeight: 600,
            px: 1,
            py: 2.2,
            borderRadius: 2,
          }}
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="h6" fontWeight={700} mb={0.5}>
            Simulation Configuration
          </Typography>

          <Typography variant="body2" color="gray" mb={2.5}>
            Select a migration to evaluate using the connected backend.
          </Typography>

          {loadingMigrations ? (
            <CircularProgress size={25} />
          ) : (
            <TextField
              select
              fullWidth
              label="Choose migration"
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
                resetSimulation();
              }}
              disabled={running}
              sx={{
                "& .MuiInputBase-root": {
                  color: "#fff",
                  borderRadius: 2,
                },
                "& .MuiInputLabel-root": { color: "gray" },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.2)",
                },
                "& .MuiSvgIcon-root": { color: "#90caf9" },
              }}
            >
              {migrations.map((migration) => (
                <MenuItem key={migration.id} value={String(migration.id)}>
                  {migration.migrationName || `Migration ${migration.id}`}
                  {" — "}
                  {migration.status}
                </MenuItem>
              ))}
            </TextField>
          )}

          {!loadingMigrations && migrations.length === 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              No migrations available. Create a migration before running a simulation.
            </Alert>
          )}

          {selectedMigration && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                borderRadius: 2,
                background: "rgba(144,202,249,0.06)",
                border: "1px solid rgba(144,202,249,0.13)",
              }}
            >
              <Typography variant="caption" color="gray">
                SELECTED MIGRATION
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
                mt={0.5}
              >
                <Typography fontWeight={600}>
                  {selectedMigration.migrationName ||
                    `Migration ${selectedMigration.id}`}
                </Typography>

                <Chip
                  label={selectedMigration.status || "UNKNOWN"}
                  size="small"
                  color={statusColor(selectedMigration.status)}
                />
              </Stack>
            </Box>
          )}

          <Divider sx={{ my: 2.5, borderColor: "rgba(255,255,255,0.1)" }} />

          <Stack
            direction="row"
            spacing={1.5}
            flexWrap="wrap"
            useFlexGap
          >
            <Button
              variant="contained"
              startIcon={
                running ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <PlayArrow />
                )
              }
              onClick={runSimulation}
              disabled={!selectedId || running || loadingMigrations}
              sx={{
                minHeight: 42,
                px: 2.5,
                fontWeight: 700,
                color: "#fff",
                backgroundColor: "#0284c7",
                "&:hover": { backgroundColor: "#0369a1" },
                "&.Mui-disabled": {
                  color: "rgba(255,255,255,0.5)",
                },
              }}
            >
              {running ? "Running Checks..." : "Run Simulation"}
            </Button>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={resetSimulation}
              disabled={running}
              sx={{
                color: "#90caf9",
                borderColor: "#90caf9",
                minHeight: 42,
                px: 2.5,
                "&:hover": {
                  borderColor: "#fff",
                  backgroundColor: "rgba(144,202,249,0.08)",
                },
              }}
            >
              Reset
            </Button>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchMigrations}
              disabled={running || loadingMigrations}
              sx={{
                color: "#90caf9",
                borderColor: "#90caf9",
                minHeight: 42,
                px: 2.5,
                "&:hover": {
                  borderColor: "#fff",
                  backgroundColor: "rgba(144,202,249,0.08)",
                },
              }}
            >
              Refresh Migrations
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            mb={2}
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Simulation Overview
              </Typography>
              <Typography variant="body2" color="gray" mt={0.4}>
                Live status of the simulation checks.
              </Typography>
            </Box>

            <Typography
              variant="h5"
              fontWeight={700}
              color="#90caf9"
            >
              {Math.round(progress)}%
            </Typography>
          </Stack>

          <Box
            sx={{
              height: 10,
              borderRadius: 5,
              background: "#26364d",
              overflow: "hidden",
              mb: 2.5,
            }}
          >
            <Box
              sx={{
                width: `${progress}%`,
                height: "100%",
                borderRadius: 5,
                background: "linear-gradient(90deg, #0284c7, #42a5f5)",
                transition: "width 0.35s ease",
              }}
            />
          </Box>

          <GridSummary
            completed={completedCount}
            failed={failedCount}
            unavailable={unavailableCount}
            total={steps.length}
          />
        </CardContent>
      </Card>

      <Card sx={panelStyle}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box mb={2}>
            <Typography variant="h6" fontWeight={700}>
              Simulation Steps
            </Typography>
            <Typography variant="body2" color="gray" mt={0.5}>
              Each stage reports the result of its backend check.
            </Typography>
          </Box>

          {steps.map((step, index) => (
            <Box
              key={step.id}
              sx={{
                display: "flex",
                gap: 2,
                alignItems: "flex-start",
                p: { xs: 1.5, md: 2 },
                mb: index === steps.length - 1 ? 0 : 1.5,
                borderRadius: 2,
                background: statusBackground(step.status),
                border: "1px solid rgba(255,255,255,0.055)",
                transition: "background 0.2s ease",
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  minWidth: 34,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(144,202,249,0.12)",
                  color: "#90caf9",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {step.id}
              </Box>

              <Box flex={1} minWidth={0}>
                <Typography fontWeight={700}>
                  {step.title}
                </Typography>

                <Typography color="gray" variant="body2" mt={0.5}>
                  {step.description}
                </Typography>

                {details[step.id] && (
                  <Typography
                    variant="body2"
                    color="#b0bec5"
                    mt={1}
                  >
                    {details[step.id]}
                  </Typography>
                )}
              </Box>

              <Chip
                label={step.status}
                color={statusColor(step.status)}
                size="small"
                sx={{
                  fontWeight: 700,
                  alignSelf: "center",
                  ...(step.status === "PENDING" && {
                    color: "#fff",
                    backgroundColor: "#d32f2f",
                    border: "1px solid #ef5350",
                    "& .MuiChip-label": {
                      color: "#fff",
                    },
                  }),
                }}
              />
            </Box>
          ))}
        </CardContent>
      </Card>

      {result && (
        <Alert
          severity={
            result === "FAILED"
              ? "error"
              : result === "INCOMPLETE"
                ? "warning"
                : "success"
          }
          sx={{
            mt: 3,
            borderRadius: 2,
            alignItems: "center",
          }}
        >
          <Typography fontWeight={700} mb={0.3}>
            Simulation Result: {result}
          </Typography>

          {result === "INCOMPLETE"
            ? "Basic checks passed, but the complete simulation requires working traffic replay."
            : "One or more required checks failed. Review the simulation steps above."}
        </Alert>
      )}

      <Typography
        color="gray"
        variant="caption"
        display="block"
        mt={2.5}
        sx={{ lineHeight: 1.7 }}
      >
        This simulator checks migration safety and shadow database connectivity.
        It does not execute the migration or modify the production database.
      </Typography>
    </Box>
  );
}

function GridSummary({ completed, failed, unavailable, total }) {
  const items = [
    { label: "Completed", value: completed, color: "#66bb6a" },
    { label: "Failed", value: failed, color: "#ef5350" },
    { label: "Unavailable", value: unavailable, color: "#ffa726" },
    { label: "Total Checks", value: total, color: "#90caf9" },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, 1fr)",
          sm: "repeat(4, 1fr)",
        },
        gap: 1.5,
      }}
    >
      {items.map((item) => (
        <Box
          key={item.label}
          sx={{
            p: 1.5,
            borderRadius: 2,
            background: "rgba(255,255,255,0.035)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{ color: item.color }}
          >
            {item.value}
          </Typography>

          <Typography variant="body2" color="gray">
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
