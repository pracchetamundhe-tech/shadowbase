
import { useState, useEffect } from "react";

import Dashboard from "./pages/Dashboard";
import MigrationEditor from "./pages/MigrationEditor";
import SQLWorkbench from "./pages/SQLWorkbench";
import Environments from "./pages/Environments";
import MigrationHistory from "./pages/MigrationHistory";
import SettingsPage from "./pages/Settings";
import Projects from "./pages/Projects";
import SchemaDiffViewer from "./pages/SchemaDiffViewer";
import MigrationSimulator from "./pages/MigrationSimulator";
import MigrationSafety from "./pages/MigrationSafety";
import SystemHealth from "./pages/SystemHealth";
import MigrationAnalytics from "./pages/MigrationAnalytics";

import { checkBackendHealth, getEnvironmentStatus } from "./services/api";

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
  Chip,
  Divider,
  ThemeProvider,
  createTheme,
} from "@mui/material";

import {
  Dashboard as DashboardIcon,
  Code,
  FolderOpen,
  CompareArrows,
  Storage,
  History,
  Settings,
  Shield,
  Cloud,
  MonitorHeart,
  BarChart,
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

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
  const timer = setTimeout(async () => {
    try {
      await checkBackendHealth();
      setBackendStatus("online");
    } catch {
      try {
        await getEnvironmentStatus();
        setBackendStatus("online");
      } catch {
        setBackendStatus("offline");
      }
    }
  }, 0);

  return () => clearTimeout(timer);
}, []);

  const statusConfig = {
    checking: {
      label: "Checking Backend",
      color: "#fbbf24",
      background: "#302718",
    },
    online: {
      label: "Sandbox Online",
      color: "#4ade80",
      background: "#153322",
    },
    offline: {
      label: "Sandbox Offline",
      color: "#f87171",
      background: "#3b2025",
    },
  };

  const currentStatus = statusConfig[backendStatus];

  const menuItems = [
    { name: "Dashboard", icon: <DashboardIcon /> },
    { name: "Projects", icon: <FolderOpen /> },
    { name: "Migration Editor", icon: <Code /> },
    { name: "Schema Diff Viewer", icon: <CompareArrows /> },
    { name: "SQL Workbench", icon: <Code /> },
    { name: "Environments", icon: <Storage /> },
    { name: "Migration History", icon: <History /> },
    { name: "Migration Simulator", icon: <CompareArrows /> },
    { name: "Migration Safety", icon: <Shield /> },
    { name: "System Health", icon: <MonitorHeart /> },
    { name: "Migration Analytics", icon: <BarChart /> },
    { name: "Settings", icon: <Settings /> },
  ];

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
                label="Zero-Downtime Schema MIGRATION SANDBOX"
                size="medium"
                sx={{
                  color: "#38bdf8",
                  bgcolor: "#172c43",
                  fontSize: 15,
                  fontWeight: 700,
                  height: 28,
                  letterSpacing: 0.5,
                  whiteSpace: "nowrap",
                }}
              />
            </Box>

            <Chip
              icon={<Cloud />}
              label={currentStatus.label}
              sx={{
                color: currentStatus.color,
                bgcolor: currentStatus.background,
                fontWeight: 700,
                border: `1px solid ${currentStatus.color}40`,
                "& .MuiChip-icon": {
                  color: currentStatus.color,
                },
              }}
            />
          </Toolbar>
        </AppBar>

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
            <Typography
              variant="caption"
              sx={{
                color: "#94a3b8",
                fontSize: "17px",
                fontWeight: 700,
                letterSpacing: "1.2px",
              }}
            >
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
          {activePage === "Dashboard" ? (
            <Dashboard />
          ) : activePage === "Migration Editor" ? (
            <MigrationEditor />
          ) : activePage === "Environments" ? (
            <Environments />
          ) : activePage === "Migration History" ? (
            <MigrationHistory />
          ) : activePage === "Settings" ? (
            <SettingsPage />
          ) : activePage === "Projects" ? (
            <Projects />
          ) : activePage === "Schema Diff Viewer" ? (
            <SchemaDiffViewer />
          ) : activePage === "SQL Workbench" ? (
            <SQLWorkbench />
          ) : activePage === "Migration Simulator" ? (
            <MigrationSimulator />
          ) : activePage === "Migration Safety" ? (
            <MigrationSafety />
          ) : activePage === "System Health" ? (
            <SystemHealth />
          ) : activePage === "Migration Analytics" ? (
            <MigrationAnalytics />
          ) : (
            <Box sx={{ color: "white", mt: 3 }}>
              <Typography variant="h4" fontWeight="bold">
                {activePage}
              </Typography>
              <Typography color="#94a3b8" sx={{ mt: 1 }}>
                This page will be developed separately.
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
