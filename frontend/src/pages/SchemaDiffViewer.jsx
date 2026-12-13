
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
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";

import {
  Refresh,
  CompareArrows,
  Storage,
} from "@mui/icons-material";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/$/, "");

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111827)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

export default function SchemaDiffViewer() {
  const [migrations, setMigrations] = useState([]);
  const [selectedMigrationId, setSelectedMigrationId] = useState("");
  const [differences, setDifferences] = useState([]);

  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");
  const [compared, setCompared] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);

  const loadMigrations = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/migrations`);

      if (!response.ok) {
        throw new Error("Unable to load saved migrations.");
      }

      const data = await response.json();

      setMigrations(data);

      if (data.length > 0) {
        setSelectedMigrationId((previous) => {
          const exists = data.some(
            (migration) => String(migration.id) === String(previous)
          );

          return exists ? previous : String(data[0].id);
        });
      } else {
        setSelectedMigrationId("");
        setDifferences([]);
        setCompared(false);
      }
    } catch (err) {
      setError(err.message || "Failed to load migrations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMigrations();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const compareSchemas = async () => {
    if (!selectedMigrationId) {
      setError("Please select a saved migration first.");
      return;
    }

    setComparing(true);
    setError("");
    setDifferences([]);
    setCompared(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/migrations/${selectedMigrationId}/safety-check`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Schema comparison failed.");
      }

      const schemaCheck = (data.checks || []).find(
        (check) => check.name === "Schema Compatibility"
      );

      if (!schemaCheck) {
        throw new Error("Schema comparison result was not returned.");
      }

      setDifferences(data.schemaDifferences || []);
      setCheckedAt(data.checkedAt || null);
      setCompared(true);
    } catch (err) {
      setError(err.message || "Unable to compare database schemas.");
    } finally {
      setComparing(false);
    }
  };

  const resetComparison = () => {
    setDifferences([]);
    setCheckedAt(null);
    setCompared(false);
    setError("");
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
            Schema Diff Viewer
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Compare the live production and shadow database schemas.
          </Typography>
        </Box>

        <Chip
          icon={<CompareArrows />}
          label="LIVE SCHEMA COMPARISON"
          color="info"
          variant="outlined"
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Database Comparison
          </Typography>

          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
          >
            <Card
              sx={{
                ...panelStyle,
                flex: 1,
                background: "rgba(59,130,246,0.10)",
              }}
            >
              <CardContent>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Storage color="info" />
                  <Typography fontWeight={600}>
                    Production Database
                  </Typography>
                </Stack>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  productiondb
                </Typography>
              </CardContent>
            </Card>

            <CompareArrows color="info" />

            <Card
              sx={{
                ...panelStyle,
                flex: 1,
                background: "rgba(16,185,129,0.10)",
              }}
            >
              <CardContent>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Storage color="success" />
                  <Typography fontWeight={600}>
                    Shadow Database
                  </Typography>
                </Stack>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  shadowdb
                </Typography>
              </CardContent>
            </Card>
          </Stack>

          <Divider sx={{ my: 3, borderColor: "#374151" }} />

          {loading ? (
            <CircularProgress size={25} />
          ) : migrations.length === 0 ? (
            <Alert severity="info">
              No saved migrations found. Save a migration in Migration Editor
              before running the schema comparison.
            </Alert>
          ) : (
            <FormControl fullWidth>
              <InputLabel sx={{ color: "#9ca3af" }}>
                Select Migration
              </InputLabel>

              <Select
                value={selectedMigrationId}
                label="Select Migration"
                onChange={(event) => {
                  setSelectedMigrationId(event.target.value);
                  resetComparison();
                }}
                sx={{
                  color: "#fff",
                  ".MuiOutlinedInput-notchedOutline": {
                    borderColor: "#475569",
                  },
                  ".MuiSvgIcon-root": {
                    color: "#fff",
                  },
                }}
              >
                {migrations.map((migration) => (
                  <MenuItem
                    key={migration.id}
                    value={String(migration.id)}
                  >
                    {migration.migrationName} (ID: {migration.id})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="info"
              startIcon={
                comparing ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <CompareArrows />
                )
              }
              onClick={compareSchemas}
              disabled={loading || comparing || !selectedMigrationId}
            >
              {comparing ? "Comparing..." : "Compare Schemas"}
            </Button>

            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Refresh />}
              onClick={loadMigrations}
              disabled={loading || comparing}
            >
              Refresh
            </Button>

            <Button
              variant="outlined"
              color="inherit"
              onClick={resetComparison}
              disabled={comparing}
            >
              Reset
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {compared && (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr 1fr",
                md: "repeat(2, 1fr)",
              },
              gap: 2,
              mb: 3,
            }}
          >
            <Card sx={panelStyle}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  Total Differences
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color={differences.length > 0 ? "#facc15" : "#4ade80"}
                  sx={{ mt: 1 }}
                >
                  {differences.length}
                </Typography>
              </CardContent>
            </Card>

            <Card sx={panelStyle}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  Comparison Status
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip
                    label={differences.length > 0 ? "DIFFERENCES FOUND" : "MATCHED"}
                    color={differences.length > 0 ? "warning" : "success"}
                  />
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Card sx={panelStyle}>
            <CardContent>
              <Typography variant="h6" fontWeight={600}>
                Schema Differences
              </Typography>

              <Divider sx={{ my: 2, borderColor: "#374151" }} />

              {differences.length === 0 ? (
                <Alert severity="success">
                  Production and shadow database schemas match. No differences
                  were detected.
                </Alert>
              ) : (
                <>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    {differences.length} schema difference(s) detected.
                    Review these before proceeding with migration.
                  </Alert>

                  <List disablePadding>
                    {differences.map((difference, index) => (
                      <ListItem
                        key={`${difference}-${index}`}
                        divider={index !== differences.length - 1}
                        sx={{ borderColor: "#374151", px: 0, py: 1.5 }}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              color="#facc15"
                              variant="body2"
                              sx={{ wordBreak: "break-word" }}
                            >
                              {index + 1}. {difference}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}

              {checkedAt && (
                <Typography
                  color="text.secondary"
                  variant="caption"
                  sx={{ display: "block", mt: 2 }}
                >
                  Last compared: {new Date(checkedAt).toLocaleString()}
                </Typography>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!compared && !comparing && (
        <Alert severity="info">
          Select a saved migration and click Compare Schemas to retrieve the
          actual production-to-shadow schema differences.
        </Alert>
      )}
    </Box>
  );
}
