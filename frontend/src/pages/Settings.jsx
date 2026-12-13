
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Divider,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Chip,
} from "@mui/material";

import {
  Settings as SettingsIcon,
  Storage,
  Code,
  DesktopWindows,
  Info,
} from "@mui/icons-material";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
};

const DEFAULT_SETTINGS = {
  editorMinimap: true,
  wordWrap: true,
  notifications: true,
  compactMode: false,
  apiUrl: "http://localhost:8081",
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem("shadowbase-settings");

    return saved
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function Settings() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [savedMessage, setSavedMessage] = useState("Settings not saved yet");

  const {
    editorMinimap,
    wordWrap,
    notifications,
    compactMode,
    apiUrl,
  } = settings;

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSavedMessage("Unsaved changes");
  };

  const handleSave = () => {
    const trimmedUrl = apiUrl.trim().replace(/\/+$/, "");

    if (!trimmedUrl || !/^https?:\/\/.+/i.test(trimmedUrl)) {
      setSavedMessage("Please enter a valid backend URL.");
      return;
    }

    const updatedSettings = {
      ...settings,
      apiUrl: trimmedUrl,
    };

    try {
      localStorage.setItem(
        "shadowbase-settings",
        JSON.stringify(updatedSettings)
      );

      setSettings(updatedSettings);
      setSavedMessage("Settings saved successfully.");
    } catch {
      setSavedMessage("Unable to save settings in this browser.");
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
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
          Settings
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
          Manage your ShadowBase application preferences and configuration.
        </Typography>
      </Box>

      {/* General Settings */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <SettingsIcon sx={{ color: "#38bdf8" }} />
            <Typography variant="h6" fontWeight="bold">
              General Preferences
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

          <FormControlLabel
            control={
              <Switch
                checked={compactMode}
                onChange={(event) =>
                  updateSetting("compactMode", event.target.checked)
                }
              />
            }
            label={
              <Box>
                <Typography color="white">Compact Layout</Typography>
                <Typography variant="caption" color="#94a3b8">
                  Use a more compact dashboard layout.
                </Typography>
              </Box>
            }
            sx={{ ml: 0, display: "flex", justifyContent: "space-between" }}
            labelPlacement="start"
          />

          <Divider sx={{ borderColor: "#293b55", my: 2 }} />

          <FormControlLabel
            control={
              <Switch
                checked={notifications}
                onChange={(event) =>
                  updateSetting("notifications", event.target.checked)
                }
              />
            }
            label={
              <Box>
                <Typography color="white">Notifications</Typography>
                <Typography variant="caption" color="#94a3b8">
                  Enable migration and system notifications.
                </Typography>
              </Box>
            }
            sx={{ ml: 0, display: "flex", justifyContent: "space-between" }}
            labelPlacement="start"
          />
        </CardContent>
      </Card>

      {/* Backend Configuration */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Storage sx={{ color: "#38bdf8" }} />
            <Typography variant="h6" fontWeight="bold">
              Backend Configuration
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

          <Typography color="#94a3b8" variant="body2" sx={{ mb: 1 }}>
            Backend API Base URL
          </Typography>

          <TextField
            fullWidth
            size="small"
            value={apiUrl}
            onChange={(event) => updateSetting("apiUrl", event.target.value)}
            placeholder="Enter backend API URL"
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "white",
                "& fieldset": { borderColor: "#475569" },
                "&:hover fieldset": { borderColor: "#38bdf8" },
              },
            }}
          />

          <Box sx={{ mt: 2 }}>
            <Chip
              label="Spring Boot API · Port 8081"
              color="success"
              size="small"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Editor Preferences */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Code sx={{ color: "#38bdf8" }} />
            <Typography variant="h6" fontWeight="bold">
              SQL Editor Preferences
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

          <FormControlLabel
            control={
              <Switch
                checked={editorMinimap}
                onChange={(event) =>
                  updateSetting("editorMinimap", event.target.checked)
                }
              />
            }
            label="Show editor minimap"
            sx={{ ml: 0, display: "flex", justifyContent: "space-between" }}
            labelPlacement="start"
          />

          <Divider sx={{ borderColor: "#293b55", my: 2 }} />

          <FormControlLabel
            control={
              <Switch
                checked={wordWrap}
                onChange={(event) =>
                  updateSetting("wordWrap", event.target.checked)
                }
              />
            }
            label="Enable word wrap"
            sx={{ ml: 0, display: "flex", justifyContent: "space-between" }}
            labelPlacement="start"
          />
        </CardContent>
      </Card>

      {/* Dashboard Preferences */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <DesktopWindows sx={{ color: "#38bdf8" }} />
            <Typography variant="h6" fontWeight="bold">
              Dashboard Preferences
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

          <Typography color="#94a3b8" variant="body2">
            Current dashboard theme
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                background: "#111c2e",
                border: "1px solid #475569",
              }}
            />
            <Typography color="white">Dark Developer Theme</Typography>
            <Chip label="Active" color="success" size="small" />
          </Box>
        </CardContent>
      </Card>

      {/* Application Information */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Info sx={{ color: "#38bdf8" }} />
            <Typography variant="h6" fontWeight="bold">
              Application Information
            </Typography>
          </Box>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography color="#94a3b8">Application</Typography>
            <Typography color="white" fontWeight="bold">
              ShadowBase
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography color="#94a3b8">Project</Typography>
            <Typography color="white">Schema Migration Sandbox</Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography color="#94a3b8">Frontend</Typography>
            <Typography color="white">React + Vite + MUI</Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Save Settings */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography
          variant="caption"
          color={savedMessage.includes("successfully") ? "#4ade80" : "#94a3b8"}
        >
          {savedMessage}
        </Typography>

        <Button
          variant="contained"
          onClick={handleSave}
          sx={{
            background: "linear-gradient(90deg, #0284c7, #2563eb)",
            px: 4,
            py: 1.2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: "bold",
          }}
        >
          Save Settings
        </Button>
      </Box>
    </Box>
  );
}

export default Settings;
