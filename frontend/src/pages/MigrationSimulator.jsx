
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

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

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
    default:
      return "default";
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
      const response = await fetch(`${API_BASE_URL}/api/migrations`);

      if (!response.ok) {
        throw new Error(`Unable to load migrations (${response.status}).`);
      }

      const data = await response.json();
      const records = Array.isArray(data) ? data : data.content || [];

      setMigrations(records);

      if (records.length > 0) {
        setSelectedId((current) => {
          if (current && records.some((item) => String(item.id) === String(current))) {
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
      // Step 1: Run the actual migration safety check.
      updateStep(1, "RUNNING");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/migrations/${selectedId}/safety-check`,
          { method: "POST" }
        );

        if (!response.ok) {
          throw new Error(`Safety check failed (${response.status}).`);
        }

        safetyData = await response.json();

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

      // Step 2: Verify actual backend and database connectivity.
      updateStep(2, "RUNNING");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/environments/status`
        );

        if (!response.ok) {
          throw new Error(`Environment check failed (${response.status}).`);
        }

        const environmentData = await response.json();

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

      // Step 3: Kafka traffic replay is not yet connected.
      updateStep(
        3,
        "UNAVAILABLE",
        "Traffic replay is not verified because Kafka integration is not available yet."
      );

      // Step 4: Use schema differences from the real safety-check response.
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

      // Step 5: Final assessment based on actual results.
      const hasFailure = !safetyPassed || !databaseConnected;
      const hasUnavailable = true;

      if (hasFailure) {
        updateStep(
          5,
          "FAILED",
          "One or more required checks failed. Do not treat this migration as ready."
        );
        setResult("FAILED");
      } else if (hasUnavailable) {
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

  const resetSimulation = () => {
    setSteps(initialSteps.map((step) => ({ ...step })));
    setDetails({});
    setResult("");
    setError("");
  };

  const completedCount = steps.filter(
    (step) => step.status === "COMPLETED"
  ).length;

  const progress = (completedCount / steps.length) * 100;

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
          <Typography color="gray" mt={0.5}>
            Evaluate migrations using actual backend checks.
          </Typography>
        </Box>

        <Chip
          icon={<Science />}
          label="Shadow Database"
          color="info"
          variant="outlined"
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Select Migration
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
                "& .MuiInputBase-root": { color: "#fff" },
                "& .MuiInputLabel-root": { color: "gray" },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.2)",
                },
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
            <Box mt={2}>
              <Typography color="gray" variant="body2">
                Selected migration status
              </Typography>
              <Chip
                label={selectedMigration.status || "UNKNOWN"}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>
          )}

          <Stack direction="row" spacing={2} mt={3} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={running ? <CircularProgress size={18} /> : <PlayArrow />}
              onClick={runSimulation}
              disabled={!selectedId || running || loadingMigrations}
            >
              {running ? "Running Checks..." : "Run Simulation"}
            </Button>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={resetSimulation}
              disabled={running}
              sx={{ color: "#90caf9", borderColor: "#90caf9" }}
            >
              Reset
            </Button>

            <Button
              variant="outlined"
              onClick={fetchMigrations}
              disabled={running || loadingMigrations}
              sx={{ color: "#90caf9", borderColor: "#90caf9" }}
            >
              Refresh Migrations
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="h6" fontWeight={600}>
              Simulation Progress
            </Typography>
            <Typography color="#90caf9" fontWeight={700}>
              {completedCount}/{steps.length} checks completed
            </Typography>
          </Stack>

          <Box
            sx={{
              height: 9,
              borderRadius: 5,
              background: "#26364d",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: `${progress}%`,
                height: "100%",
                background: "#42a5f5",
                transition: "width 0.3s",
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Card sx={panelStyle}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Simulation Steps
          </Typography>

          {steps.map((step, index) => (
            <Box key={step.id}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
                py={2}
              >
                <Box flex={1}>
                  <Typography fontWeight={600}>
                    {index + 1}. {step.title}
                  </Typography>
                  <Typography color="gray" variant="body2" mt={0.5}>
                    {step.description}
                  </Typography>

                  {details[step.id] && (
                    <Typography
                      variant="body2"
                      color="gray"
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
                />
              </Stack>

              {index !== steps.length - 1 && (
                <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
              )}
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
          sx={{ mt: 3 }}
        >
          <Typography fontWeight={700}>
            Simulation Result: {result}
          </Typography>
          {result === "INCOMPLETE"
            ? "Some checks passed, but the complete simulation requires working traffic replay."
            : "Review the simulation steps above for the actual check results."}
        </Alert>
      )}

      <Typography color="gray" variant="caption" display="block" mt={2}>
        This simulator checks migration safety and shadow database connectivity.
        It does not execute the migration or modify the production database.
      </Typography>
    </Box>
  );
}
