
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
} from "@mui/material";

import {
  Code,
  PlayArrow,
  Terminal,
  Shield,
  Save,
  RestartAlt,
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

const defaultSQL = `-- Write your migration SQL here

CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);`;

function MigrationEditor() {
  const [sqlCode, setSqlCode] = useState(defaultSQL);
  const [isModified, setIsModified] = useState(false);
  const [executionStatus, setExecutionStatus] = useState("Ready");

  const [consoleOutput, setConsoleOutput] = useState([
    "Console initialized. Waiting for execution...",
  ]);

  const handleResetSQL = () => {
    setSqlCode(defaultSQL);
    setIsModified(false);
  };

  const handleSaveSQL = () => {
    const blob = new Blob([sqlCode], { type: "text/sql" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "migration.sql";
    link.click();

    URL.revokeObjectURL(url);
    setIsModified(false);
  };

  const handleRunMigration = () => {
    if (!sqlCode.trim()) {
      setExecutionStatus("Failed");
      setConsoleOutput([
        "[ERROR] No SQL query found. Please enter a query first.",
      ]);
      return;
    }

    setExecutionStatus("Running");

    setConsoleOutput([
      "[INFO] Starting migration...",
      "[INFO] Running in frontend demo mode.",
      "[INFO] Waiting for execution result...",
    ]);

    setTimeout(() => {
      setExecutionStatus("Success");

      setConsoleOutput((previousMessages) => [
        ...previousMessages,
        "[SUCCESS] Demo migration completed.",
        "[INFO] No SQL was executed against a database.",
      ]);
    }, 1000);
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      {/* Page Heading */}
      <Box sx={{ mb: 3 }}>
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
          Migration Editor
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
          Write, edit, and safely test your database migration SQL.
        </Typography>
      </Box>

      {/* SQL Editor */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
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
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Code sx={{ color: "#38bdf8" }} />
              <Typography variant="h6" fontWeight="bold">
                SQL Migration Workspace
              </Typography>
            </Box>

            <Chip
              label={isModified ? "Unsaved Changes" : "Saved"}
              size="small"
              color={isModified ? "warning" : "success"}
            />
          </Box>

          <Box
            sx={{
              bgcolor: "#0b1120",
              border: "1px solid #263247",
              borderRadius: 2,
              p: { xs: 1, md: 2 },
              overflow: "hidden",
            }}
          >
            <Editor
              height="420px"
              defaultLanguage="sql"
              theme="vs-dark"
              value={sqlCode}
              onChange={(value) => {
                setSqlCode(value || "");
                setIsModified(true);
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "on",
                automaticLayout: true,
                scrollBeyondLastLine: false,
              }}
            />
          </Box>

          {/* Editor Buttons */}
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              mt: 2,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="outlined"
              startIcon={<RestartAlt />}
              onClick={handleResetSQL}
              sx={{ color: "#cbd5e1", borderColor: "#475569" }}
            >
              Reset
            </Button>

            <Button
              variant="outlined"
              startIcon={<Save />}
              onClick={handleSaveSQL}
              sx={{ color: "#cbd5e1", borderColor: "#475569" }}
            >
              Save SQL
            </Button>

            <Button
              variant="contained"
              startIcon={<PlayArrow />}
              onClick={handleRunMigration}
              sx={{
                background: "linear-gradient(90deg, #0284c7, #2563eb)",
              }}
            >
              Run Migration
            </Button>

            <Button
              variant="outlined"
              startIcon={<Terminal />}
              onClick={() => {
                document
                  .getElementById("execution-console")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              sx={{ color: "#cbd5e1", borderColor: "#475569" }}
            >
              View Console
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Execution Console */}
      <Card sx={{ ...panelStyle, mb: 3 }} id="execution-console">
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Terminal sx={{ color: "#38bdf8" }} />
              <Typography fontWeight="bold" color="white">
                Execution Console
              </Typography>
            </Box>

            <Chip
              label={executionStatus}
              size="small"
              color={
                executionStatus === "Success"
                  ? "success"
                  : executionStatus === "Failed"
                    ? "error"
                    : executionStatus === "Running"
                      ? "info"
                      : "default"
              }
            />
          </Box>

          <Box
            sx={{
              minHeight: 130,
              maxHeight: 220,
              overflowY: "auto",
              fontFamily: "monospace",
            }}
          >
            {consoleOutput.map((message, index) => (
              <Typography
                key={index}
                variant="body2"
                sx={{
                  color: message.includes("[SUCCESS]")
                    ? "#4ade80"
                    : message.includes("[ERROR]")
                      ? "#f87171"
                      : "#94a3b8",
                  mb: 1,
                  whiteSpace: "pre-wrap",
                }}
              >
                {message}
              </Typography>
            ))}
          </Box>

          <Divider sx={{ borderColor: "#263247", my: 1.5 }} />

          <Button
            size="small"
            onClick={() => {
              setConsoleOutput([]);
              setExecutionStatus("Ready");
            }}
            sx={{ color: "#94a3b8" }}
          >
            Clear Console
          </Button>
        </CardContent>
      </Card>

      {/* Migration Execution Status */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="h6">
              Migration Execution Status
            </Typography>

            <Chip
              label={executionStatus}
              size="small"
              color={
                executionStatus === "Success"
                  ? "success"
                  : executionStatus === "Failed"
                    ? "error"
                    : executionStatus === "Running"
                      ? "info"
                      : "warning"
              }
            />
          </Box>

          <Typography color="#94a3b8" variant="body2">
            Latest Migration
          </Typography>

          <Typography sx={{ mt: 1 }}>
            Schema Migration – users table
          </Typography>

          <Typography variant="caption" color="#64748b">
            {executionStatus === "Ready"
              ? "Waiting for migration execution"
              : `Migration status: ${executionStatus}`}
          </Typography>

          <Box sx={{ display: "flex", gap: 5, flexWrap: "wrap", mt: 3 }}>
            <Box>
              <Typography variant="caption" color="#94a3b8">
                Execution Time
              </Typography>
              <Typography color="white">Demo mode</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="#94a3b8">
                Last Updated
              </Typography>
              <Typography color="white">Demo mode</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Migration Logs */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="h6">Migration Logs</Typography>
            <Chip label="Sample Logs" size="small" color="info" />
          </Box>

          <Box sx={{ bgcolor: "#0b1220", borderRadius: 2, p: 2 }}>
            <Typography color="#64748b" variant="caption" display="block">
              10:30:01 AM
            </Typography>

            <Typography color="#4ade80" variant="body2" sx={{ mb: 1 }}>
              [INFO] ShadowBase dashboard initialized
            </Typography>

            <Typography color="#64748b" variant="caption" display="block">
              10:30:05 AM
            </Typography>

            <Typography color="#4ade80" variant="body2" sx={{ mb: 1 }}>
              [INFO] SQL editor is ready
            </Typography>

            <Typography color="#64748b" variant="caption" display="block">
              10:30:10 AM
            </Typography>

            <Typography color="#fbbf24" variant="body2">
              [WAITING] Awaiting migration execution
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Migration Safety */}
      <Card sx={panelStyle}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Shield sx={{ color: "#38bdf8" }} />
            <Typography variant="h6">Migration Safety</Typography>
          </Box>

          <Typography color="#94a3b8" sx={{ mt: 1 }}>
            Safety analysis will be available after migration testing.
          </Typography>

          <Typography variant="caption" color="#64748b">
            No safety score available yet – waiting for actual test results.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default MigrationEditor;
