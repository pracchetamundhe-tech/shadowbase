import { useState } from "react";
import Editor from "@monaco-editor/react";

import QueryActivityChart from "./components/QueryActivityChart";
import ErrorRateChart from "./components/ErrorRateChart";
import MigrationProgressChart from "./components/MigrationProgressChart";
import ErrorStatisticsChart from "./components/ErrorStatisticsChart";
import SystemHealthPanel from "./components/SystemHealthPanel";

import {
  AppBar,
  Toolbar,
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Divider,
  ThemeProvider,
  createTheme,
} from "@mui/material";

import {
  Dashboard,
  Code,
  Storage,
  Refresh,
  History,
  Settings,
  PlayArrow,
  Add,
  Terminal,
  Shield,
  Cloud,
} from "@mui/icons-material";

const drawerWidth = 360;

const theme = createTheme({
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontFamily: "'Space Grotesk', sans-serif" },
    h2: { fontFamily: "'Space Grotesk', sans-serif" },
    h3: { fontFamily: "'Space Grotesk', sans-serif" },
    h4: { fontFamily: "'Space Grotesk', sans-serif" },
    h5: { fontFamily: "'Space Grotesk', sans-serif" },
    h6: { fontFamily: "'Space Grotesk', sans-serif" },
  },
});

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
  width: "100%",
  minWidth: 0,
};

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [queryActivityData, setQueryActivityData] = useState(null);
  const [successFailureData, setSuccessFailureData] = useState(null);
  const [migrationProgressData, setMigrationProgressData] = useState(null);
  const [errorStatisticsData, setErrorStatisticsData] = useState(null);

  const [sqlCode, setSqlCode] = useState(`-- Write your migration SQL here

CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);`);

  const [isModified, setIsModified] = useState(false);
  const [executionStatus, setExecutionStatus] = useState("Ready");

  const [consoleOutput, setConsoleOutput] = useState([
    "Console initialized. Waiting for execution...",
  ]);

  const menuItems = [
    { name: "Dashboard", icon: <Dashboard /> },
    { name: "Migration Editor", icon: <Code /> },
    { name: "Environments", icon: <Storage /> },
    { name: "Migration History", icon: <History /> },
    { name: "Settings", icon: <Settings /> },
  ];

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

  const handleResetSQL = () => {
    setSqlCode(`-- Write your migration SQL here

CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);`);
    setIsModified(false);
  };

  const handleSaveSQL = () => {
    const blob = new Blob([sqlCode], { type: "text/sql" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "migration.sql";
    link.click();

    setIsModified(false);
    URL.revokeObjectURL(url);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          display: "flex",
          width: "100%",
          minHeight: "100vh",
          boxSizing: "border-box",
          background:
            "linear-gradient(135deg, #080d18 0%, #101b2d 55%, #0b1220 100%)",
          color: "#e2e8f0",
        }}
      >
        {/* Top navigation */}
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            width: "100%",
            background: "rgba(15, 23, 42, 0.96)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid #263b55",
            zIndex: 1201,
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
          }}
        >
          <Toolbar
            sx={{
              justifyContent: "space-between",
              minHeight: "72px",
              px: { xs: 2, md: 3 },
              background: "linear-gradient(90deg, #111c2e, #131f33)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Shield sx={{ color: "#38bdf8", fontSize: 36 }} />

              <Typography
                variant="h6"
                sx={{
                  fontSize: 40,
                  fontWeight: 800,
                  letterSpacing: 0.3,
                  whiteSpace: "nowrap",
                }}
              >
                ShadowBase
              </Typography>

              <Chip
                label="MIGRATION SANDBOX"
                size="medium"
                sx={{
                  color: "#38bdf8",
                  bgcolor: "#172c43",
                  fontSize: 11,
                  fontWeight: 700,
                  height: 28,
                  letterSpacing: 0.5,
                  whiteSpace: "nowrap",
                }}
              />
            </Box>

            <Chip
              icon={<Cloud />}
              label="Sandbox Offline"
              sx={{ color: "#fbbf24", bgcolor: "#302718" }}
            />
          </Toolbar>
        </AppBar>

        {/* Sidebar */}

        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              background: "linear-gradient(180deg, #111c2e 0%, #0c1422 100%)",
              color: "#cbd5e1",
              borderRight: "1px solid #263b55",
              pt: 10,
              px: 1,
              boxShadow: "8px 0 30px rgba(0,0,0,0.15)",
              overflowX: "hidden",
            },
          }}
        >
          <Box sx={{ px: 2, py: 2 }}>
            <Typography variant="caption" color="#64748b">
              WORKSPACE
            </Typography>
          </Box>

          <List sx={{ px: 0.5, pt: 1 }}>
            {menuItems.map((item) => (
              <ListItemButton
                key={item.name}
                selected={activePage === item.name}
                onClick={() => setActivePage(item.name)}
                sx={{
                  mx: 1,
                  mb: 1,
                  py: 1.5,
                  px: 2,
                  minHeight: 48,
                  borderRadius: "10px",
                  color: "#94a3b8",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.25s ease",

                  "&:hover": {
                    bgcolor: "rgba(56, 189, 248, 0.10)",
                    color: "#e0f2fe",
                    transform: "translateX(4px)",
                  },

                  "&.Mui-selected": {
                    background:
                      "linear-gradient(90deg, rgba(14,165,233,0.20), rgba(14,165,233,0.05))",
                    color: "#38bdf8",
                    boxShadow: "inset 3px 0 0 #38bdf8",
                  },

                  "&.Mui-selected:hover": {
                    bgcolor: "rgba(56, 189, 248, 0.16)",
                    transform: "translateX(3px)",
                  },

                  "& .MuiListItemIcon-root": {
                    color: "inherit",
                    minWidth: 42,
                    transition: "transform 0.25s ease",
                  },

                  "&:hover .MuiListItemIcon-root": {
                    transform: "scale(1.08)",
                  },

                  "& .MuiListItemText-primary": {
                    fontSize: "20px",
                    fontWeight: activePage === item.name ? 700 : 500,
                    letterSpacing: "0.2px",
                    transition: "font-weight 0.2s ease",
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>

                <ListItemText primary={item.name} />
              </ListItemButton>
            ))}
          </List>

          <Box sx={{ mt: "auto", p: 2 }}>
            <Divider sx={{ borderColor: "#263247", mb: 2 }} />

            <Typography variant="caption" color="#64748b">
              SHADOWBASE
            </Typography>

            <Typography variant="body2" color="#94a3b8">
              Zero-Downtime Schema Migration
            </Typography>
          </Box>
        </Drawer>

        {/* Full-width main content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            flexBasis: 0,
            width: 0,
            maxWidth: "none",
            minWidth: 0,
            boxSizing: "border-box",
            px: { xs: 2, sm: 2.5, lg: 3 },
            pb: 4,
            pt: "96px",
            overflowX: "hidden",
          }}
        >
          {/* Dashboard heading */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              flexWrap: "wrap",
              gap: 2,
              mb: 3,
              width: "100%",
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
                {activePage}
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
                boxShadow: "0 4px 14px rgba(37,99,235,0.25)",
                "&:hover": {
                  background: "linear-gradient(90deg, #0369a1, #1d4ed8)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 18px rgba(37,99,235,0.35)",
                },
              }}
            >
              New Environment
            </Button>
          </Box>

          {/* Database environment cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2.5,
              width: "100%",
              mb: 3,
            }}
          >
            <Card sx={{ ...panelStyle, minHeight: 155 }}>
              <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
                <Typography
                  color="#94a3b8"
                  variant="body2"
                  sx={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.8 }}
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

                  <Typography
                    variant="h6"
                    sx={{ fontSize: 21, fontWeight: 700 }}
                  >
                    MySQL
                  </Typography>

                  <Chip label="Not connected" size="small" color="warning" />
                </Box>

                <Typography
                  variant="caption"
                  color="#64748b"
                  sx={{ display: "block", mt: 4, fontSize: 20 }}
                >
                  Source database environment
                </Typography>
              </CardContent>
            </Card>

            <Card sx={{ ...panelStyle, minHeight: 155 }}>
              <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
                <Typography
                  color="#94a3b8"
                  variant="body2"
                  sx={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.8 }}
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

                  <Typography
                    variant="h6"
                    sx={{ fontSize: 21, fontWeight: 700 }}
                  >
                    MySQL Sandbox
                  </Typography>

                  <Chip label="Not created" size="small" color="warning" />
                </Box>

                <Typography
                  variant="caption"
                  color="#64748b"
                  sx={{ display: "block", mt: 1.5, fontSize: 20 }}
                >
                  Isolated migration testing environment
                </Typography>
              </CardContent>
            </Card>
          </Box>

          {/* Performance metrics heading */}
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
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ color: "#e2e8f0", letterSpacing: "0.3px" }}
            >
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

          {/* Performance metric cards */}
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
              width: "100%",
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
                    boxShadow: "0 12px 30px rgba(56,189,248,0.10)",
                  },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Chip
                    label="DEMO DATA"
                    size="small"
                    sx={{
                      mb: 1.5,
                      backgroundColor: "rgba(56, 189, 248, 0.12)",
                      color: "#38bdf8",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      letterSpacing: 1,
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

                    <Box
                      sx={{
                        color: ["#60a5fa", "#f87171", "#4ade80"][index],
                        fontSize: "22px",
                      }}
                    >
                      {["↻", "⚠", "✓"][index]}
                    </Box>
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

          {/* Dashboard charts */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2.5,
              width: "100%",
              mb: 3,
              alignItems: "stretch",
            }}
          >
            <Box sx={{ minWidth: 0, width: "100%" }}>
              <QueryActivityChart data={queryActivityData} />
            </Box>

            <Box sx={{ minWidth: 0, width: "100%" }}>
              <ErrorRateChart data={successFailureData} />
            </Box>

            <Box sx={{ minWidth: 0, width: "100%" }}>
              <MigrationProgressChart data={migrationProgressData} />
            </Box>

            <Box sx={{ minWidth: 0, width: "100%" }}>
              <ErrorStatisticsChart data={errorStatisticsData} />
            </Box>
          </Box>

          {/* System health */}
          <Box sx={{ width: "100%", mb: 3 }}>
            <SystemHealthPanel />
          </Box>

          {/* Migration workspace */}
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
                    Migration Workspace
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
                  width: "100%",
                  boxSizing: "border-box",
                  overflow: "hidden",
                }}
              >
                <Editor
                  height="320px"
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

              {/* Workspace buttons */}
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
                  onClick={handleResetSQL}
                  sx={{
                    color: "#cbd5e1",
                    borderColor: "#475569",
                    textTransform: "none",
                    borderRadius: 2,
                    px: 2,
                    "&:hover": {
                      borderColor: "#38bdf8",
                      background: "rgba(56,189,248,0.08)",
                    },
                  }}
                >
                  Reset
                </Button>

                <Button
                  variant="outlined"
                  onClick={handleSaveSQL}
                  sx={{
                    color: "#cbd5e1",
                    borderColor: "#475569",
                    textTransform: "none",
                    borderRadius: 2,
                    px: 2,
                    "&:hover": {
                      borderColor: "#38bdf8",
                      background: "rgba(56,189,248,0.08)",
                    },
                  }}
                >
                  Save
                </Button>

                <Button
                  variant="contained"
                  startIcon={<PlayArrow />}
                  onClick={handleRunMigration}
                  sx={{
                    background: "linear-gradient(90deg, #0284c7, #2563eb)",
                    color: "#fff",
                    textTransform: "none",
                    borderRadius: 2,
                    px: 2,
                    boxShadow: "0 4px 14px rgba(37,99,235,0.2)",
                    "&:hover": {
                      background: "linear-gradient(90deg, #0369a1, #1d4ed8)",
                      transform: "translateY(-2px)",
                    },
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
                  sx={{
                    color: "#cbd5e1",
                    borderColor: "#475569",
                    textTransform: "none",
                    borderRadius: 2,
                    px: 2,
                    "&:hover": {
                      borderColor: "#38bdf8",
                      background: "rgba(56,189,248,0.08)",
                    },
                  }}
                >
                  View Console
                </Button>
              </Box>

              {/* SQL Execution Console */}
              <Box
                id="execution-console"
                sx={{
                  mt: 3,
                  p: { xs: 2, md: 2.5 },
                  backgroundColor: "#080f1c",
                  border: "1px solid #263247",
                  borderRadius: 2,
                  width: "100%",
                  boxSizing: "border-box",
                }}
              >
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
                    minHeight: 110,
                    maxHeight: 200,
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
                  sx={{
                    color: "#94a3b8",
                    textTransform: "none",
                  }}
                >
                  Clear Console
                </Button>
              </Box>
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
                <Typography variant="h6">Migration Execution Status</Typography>

                <Chip label="Not Started" color="warning" size="small" />
              </Box>

              <Typography color="#94a3b8" variant="body2">
                Latest Migration
              </Typography>

              <Typography sx={{ mt: 1 }}>
                Schema Migration – users table
              </Typography>

              <Typography variant="caption" color="#64748b">
                Waiting for migration execution
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  gap: 5,
                  flexWrap: "wrap",
                  mt: 3,
                }}
              >
                <Box>
                  <Typography variant="caption" color="#94a3b8">
                    Execution Time
                  </Typography>

                  <Typography color="white">Not available</Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="#94a3b8">
                    Last Updated
                  </Typography>

                  <Typography color="white">Not available</Typography>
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

              <Box
                sx={{
                  bgcolor: "#0b1220",
                  borderRadius: 2,
                  p: 2,
                }}
              >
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
      </Box>
    </ThemeProvider>
  );
}

export default App;
