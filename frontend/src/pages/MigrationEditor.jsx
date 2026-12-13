
import { useState } from "react";
import Editor from "@monaco-editor/react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  TextField,
  CircularProgress,
  Alert,
  Stack,
} from "@mui/material";

import {
  Code,
  PlayArrow,
  Terminal,
  Shield,
  Save,
  RestartAlt,
  Download,
} from "@mui/icons-material";

import {
  createMigration,
  executeMigration,
  getMigrationById,
} from "../services/api";

const defaultSQL = `CREATE TABLE shadowbase_test (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    test_name VARCHAR(100)
);`;

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111827)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

const getStatusColor = (status) => {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "FAILED":
      return "error";
    case "RUNNING":
      return "warning";
    default:
      return "default";
  }
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString();
};

export default function MigrationEditor() {
  const [sqlCode, setSqlCode] = useState(defaultSQL);
  const [migrationName, setMigrationName] = useState(
    "ShadowBase Test Migration"
  );
  const [isModified, setIsModified] = useState(true);

  const [migrationId, setMigrationId] = useState(null);
  const [migrationStatus, setMigrationStatus] = useState("NOT_SAVED");
  const [executionTime, setExecutionTime] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const [consoleOutput, setConsoleOutput] = useState([
    {
      type: "INFO",
      message: "SQL editor initialized.",
      time: new Date().toLocaleTimeString(),
    },
    {
      type: "INFO",
      message: "Backend execution is available through the Migration API.",
      time: new Date().toLocaleTimeString(),
    },
  ]);

  const addConsoleMessage = (type, message) => {
    setConsoleOutput((previous) => [
      ...previous,
      {
        type,
        message,
        time: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const handleEditorChange = (value) => {
    setSqlCode(value || "");
    setIsModified(true);
    setErrorMessage("");
    setMigrationStatus("NOT_SAVED");
  };

  const handleResetSQL = () => {
    setSqlCode(defaultSQL);
    setMigrationName("ShadowBase Test Migration");
    setMigrationId(null);
    setIsModified(true);
    setMigrationStatus("NOT_SAVED");
    setExecutionTime(null);
    setLastUpdated(null);
    setErrorMessage("");

    addConsoleMessage("INFO", "Editor reset to the default SQL.");
  };

  const handleDownloadSQL = () => {
    const blob = new Blob([sqlCode], {
      type: "text/sql;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "migration.sql";
    link.click();

    URL.revokeObjectURL(url);

    addConsoleMessage("INFO", "SQL file downloaded.");
  };

  const saveMigration = async () => {
    if (!migrationName.trim()) {
      throw new Error("Please enter a migration name.");
    }

    if (!sqlCode.trim()) {
      throw new Error("SQL query cannot be empty.");
    }

    setIsSaving(true);

    try {
      addConsoleMessage("INFO", "Saving migration to backend...");

      const result = await createMigration(
        migrationName.trim(),
        sqlCode
      );

      if (!result || !result.id) {
        throw new Error(
          "Migration was not saved. The backend did not return a migration ID."
        );
      }

      setMigrationId(result.id);
      setMigrationStatus(result.status || "PENDING");
      setIsModified(false);
      setExecutionTime(result.durationMs ?? null);
      setLastUpdated(result.createdAt || new Date().toISOString());
      setErrorMessage("");

      addConsoleMessage(
        "SUCCESS",
        `Migration saved successfully. ID: ${result.id}`
      );

      return result.id;
    } catch (error) {
      addConsoleMessage(
        "ERROR",
        error.message || "Could not save migration."
      );

      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveMigration = async () => {
    try {
      await saveMigration();
    } catch (error) {
      setErrorMessage(error.message || "Migration save failed.");
    }
  };

  const refreshMigrationDetails = async (id) => {
    try {
      const result = await getMigrationById(id);

      if (result) {
        setMigrationStatus(result.status || "PENDING");
        setExecutionTime(result.durationMs ?? null);

        setLastUpdated(
          result.completedAt ||
          result.startedAt ||
          result.createdAt ||
          null
        );

        setErrorMessage(result.errorMessage || "");

        return result;
      }
    } catch {
      addConsoleMessage(
        "WARNING",
        "Could not refresh migration details from the backend."
      );
    }

    return null;
  };

  const handleRunMigration = async () => {
    if (!sqlCode.trim()) {
      setErrorMessage("Please enter SQL before running the migration.");
      return;
    }

    if (isRunning || isSaving) return;

    setIsRunning(true);
    setErrorMessage("");
    setExecutionTime(null);

    let currentMigrationId = migrationId;

    try {
      addConsoleMessage("INFO", "Preparing migration execution...");

      if (!currentMigrationId || isModified) {
        currentMigrationId = await saveMigration();
      }

      addConsoleMessage(
        "INFO",
        `Executing migration ID ${currentMigrationId}...`
      );

      setMigrationStatus("RUNNING");

      await executeMigration(currentMigrationId);

      const result = await refreshMigrationDetails(currentMigrationId);

      if (result?.status === "FAILED") {
        throw new Error(
          result.errorMessage || "Migration execution failed."
        );
      }

      if (result?.status === "COMPLETED") {
        addConsoleMessage(
          "SUCCESS",
          "Migration completed successfully on the shadow database."
        );
      } else {
        addConsoleMessage(
          "WARNING",
          "Execution request completed. Check the migration status in the backend."
        );
      }
    } catch (error) {
      const result = currentMigrationId
        ? await refreshMigrationDetails(currentMigrationId)
        : null;

      const message =
        result?.errorMessage ||
        error.message ||
        "Migration execution failed.";

      setMigrationStatus(result?.status || "FAILED");
      setErrorMessage(message);

      addConsoleMessage("ERROR", message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleClearConsole = () => {
    setConsoleOutput([]);
  };

  return (
    <Box sx={{ p: { xs: 1, md: 3 }, color: "#fff" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Migration Editor
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Create, save and execute database schema migrations.
          </Typography>
        </Box>

        <Chip
          label="Shadow Database Execution"
          color="info"
          variant="outlined"
        />
      </Stack>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Code color="info" />
            <Typography variant="h6" fontWeight={600}>
              SQL Workspace
            </Typography>
          </Stack>

          <TextField
            fullWidth
            label="Migration Name"
            value={migrationName}
            onChange={(event) => {
              setMigrationName(event.target.value);
              setIsModified(true);
            }}
            sx={{
              mb: 2,
              "& .MuiInputBase-root": { color: "#fff" },
              "& .MuiInputLabel-root": { color: "#9ca3af" },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#374151",
              },
            }}
          />

          <Box
            sx={{
              overflow: "hidden",
              border: "1px solid #374151",
              borderRadius: 2,
            }}
          >
            <Editor
              height="420px"
              defaultLanguage="sql"
              theme="vs-dark"
              value={sqlCode}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "on",
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                padding: { top: 15 },
              }}
            />
          </Box>

          <Stack
            direction="row"
            flexWrap="wrap"
            gap={1.5}
            sx={{ mt: 2 }}
          >
            <Button
              variant="outlined"
              startIcon={<RestartAlt />}
              onClick={handleResetSQL}
              disabled={isRunning || isSaving}
            >
              Reset
            </Button>

            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleDownloadSQL}
            >
              Download SQL
            </Button>

            <Button
              variant="contained"
              color="info"
              startIcon={
                isSaving ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <Save />
                )
              }
              onClick={handleSaveMigration}
              disabled={isSaving || isRunning}
            >
              {isSaving ? "Saving..." : "Save Migration"}
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={
                isRunning ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <PlayArrow />
                )
              }
              onClick={handleRunMigration}
              disabled={isRunning || isSaving}
            >
              {isRunning ? "Executing..." : "Run Migration"}
            </Button>
          </Stack>

          {isModified && (
            <Typography
              variant="caption"
              color="warning.main"
              sx={{ display: "block", mt: 1.5 }}
            >
              Unsaved changes
            </Typography>
          )}
        </CardContent>
      </Card>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3, whiteSpace: "pre-wrap" }}>
          {errorMessage}
        </Alert>
      )}

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Terminal color="info" />
              <Typography variant="h6" fontWeight={600}>
                Execution Console
              </Typography>
            </Stack>

            <Button
              size="small"
              color="inherit"
              onClick={handleClearConsole}
            >
              Clear Console
            </Button>
          </Stack>

          <Box
            sx={{
              background: "#080f1c",
              borderRadius: 2,
              p: 2,
              minHeight: 150,
              maxHeight: 280,
              overflowY: "auto",
              fontFamily: "monospace",
            }}
          >
            {consoleOutput.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                Console is empty.
              </Typography>
            ) : (
              consoleOutput.map((item, index) => (
                <Box
                  key={`${item.time}-${index}`}
                  sx={{ display: "flex", gap: 1, mb: 1 }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ minWidth: 90 }}
                  >
                    {item.time}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color:
                        item.type === "ERROR"
                          ? "#f87171"
                          : item.type === "SUCCESS"
                          ? "#4ade80"
                          : item.type === "WARNING"
                          ? "#facc15"
                          : "#cbd5e1",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    [{item.type}] {item.message}
                  </Typography>
                </Box>
              ))
            )}
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Migration Execution Status
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={3}
            flexWrap="wrap"
          >
            <Box>
              <Typography color="text.secondary" variant="body2">
                Migration Status
              </Typography>

              <Chip
                label={migrationStatus.replace("_", " ")}
                color={getStatusColor(migrationStatus)}
                sx={{ mt: 1 }}
              />
            </Box>

            <Box>
              <Typography color="text.secondary" variant="body2">
                Migration ID
              </Typography>
              <Typography fontWeight={600}>
                {migrationId ?? "Not saved"}
              </Typography>
            </Box>

            <Box>
              <Typography color="text.secondary" variant="body2">
                Execution Time
              </Typography>
              <Typography fontWeight={600}>
                {executionTime != null
                  ? `${executionTime} ms`
                  : "Not available"}
              </Typography>
            </Box>

            <Box>
              <Typography color="text.secondary" variant="body2">
                Last Updated
              </Typography>
              <Typography fontWeight={600}>
                {formatDate(lastUpdated)}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Shield color="info" />
            <Typography variant="h6" fontWeight={600}>
              Migration Safety
            </Typography>
          </Stack>

          <Divider sx={{ my: 2, borderColor: "#374151" }} />

          <Alert severity="info">
            Automated migration safety analysis is not connected yet.
            No safety score or validation result is being assumed.
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
}
