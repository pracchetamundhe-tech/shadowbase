
import { useEffect, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Stack,
} from "@mui/material";

import {
  Security,
  Refresh,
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

const statusColor = (status) => {
  switch (status) {
    case "PASSED":
      return "success";
    case "FAILED":
      return "error";
    case "WARNING":
      return "warning";
    default:
      return "default";
  }
};

export default function MigrationSafety() {
  const [migrations, setMigrations] = useState([]);
  const [selectedMigrationId, setSelectedMigrationId] = useState("");

  const [checks, setChecks] = useState([]);
  const [schemaDifferences, setSchemaDifferences] = useState([]);
  const [overallStatus, setOverallStatus] = useState("");
  const [checkedAt, setCheckedAt] = useState(null);

  const [loadingMigrations, setLoadingMigrations] = useState(true);
  const [scanning, setScanning] = useState(false);

  const [error, setError] = useState("");
  const [scanned, setScanned] = useState(false);

  const passedCount = checks.filter(
    (check) => check.status === "PASSED"
  ).length;

  const warningCount = checks.filter(
    (check) => check.status === "WARNING"
  ).length;

  const failedCount = checks.filter(
    (check) => check.status === "FAILED"
  ).length;

  const notCheckedCount = checks.filter(
    (check) => check.status === "NOT_CHECKED"
  ).length;

  const score =
    checks.length > 0
      ? Math.round((passedCount / checks.length) * 100)
      : 0;

  const fetchMigrations = async () => {
    setLoadingMigrations(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/migrations`
      );

      if (!response.ok) {
        throw new Error("Could not load migrations from backend.");
      }

      const data = await response.json();

      setMigrations(data);

      if (data.length > 0) {
        setSelectedMigrationId((previous) => {
          const stillExists = data.some(
            (migration) => String(migration.id) === String(previous)
          );

          return stillExists
            ? previous
            : String(data[0].id);
        });
      } else {
        setSelectedMigrationId("");
        setChecks([]);
        setSchemaDifferences([]);
        setOverallStatus("");
        setCheckedAt(null);
        setScanned(false);
      }
    } catch (err) {
      setError(err.message || "Failed to load migrations.");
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

  const runScan = async () => {
    if (!selectedMigrationId) {
      setError("Please select a migration first.");
      return;
    }

    setScanning(true);
    setError("");
    setChecks([]);
    setSchemaDifferences([]);
    setScanned(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/migrations/${selectedMigrationId}/safety-check`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Safety scan failed."
        );
      }

      setChecks(data.checks || []);
      setSchemaDifferences(data.schemaDifferences || []);
      setOverallStatus(data.overallStatus || "NOT_CHECKED");
      setCheckedAt(data.checkedAt || null);
      setScanned(true);
    } catch (err) {
      setError(err.message || "Unable to complete safety scan.");
    } finally {
      setScanning(false);
    }
  };

  const resetScan = () => {
    setChecks([]);
    setSchemaDifferences([]);
    setOverallStatus("");
    setCheckedAt(null);
    setScanned(false);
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
            Migration Safety
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Analyse migration SQL using backend safety checks.
          </Typography>
        </Box>

        <Chip
          icon={<Security />}
          label="BACKEND SAFETY ANALYSIS"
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
            Select Migration
          </Typography>

          {loadingMigrations ? (
            <CircularProgress size={25} />
          ) : migrations.length === 0 ? (
            <Alert severity="info">
              No saved migrations found. Create and save a migration
              in Migration Editor first.
            </Alert>
          ) : (
            <FormControl fullWidth>
              <InputLabel sx={{ color: "#9ca3af" }}>
                Migration
              </InputLabel>

              <Select
                value={selectedMigrationId}
                label="Migration"
                onChange={(event) => {
                  setSelectedMigrationId(event.target.value);
                  resetScan();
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
    scanning ? (
      <CircularProgress size={17} color="inherit" />
    ) : (
      <Security />
    )
  }
  onClick={runScan}
  disabled={
    loadingMigrations ||
    scanning ||
    !selectedMigrationId
  }
  sx={{
    minHeight: 42,
    px: 2.5,
    fontWeight: 700,
    color: "#ffffff",
    backgroundColor: "#0284c7",
    "&:hover": {
      backgroundColor: "#0369a1",
    },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.5)",
      backgroundColor: "rgba(2,132,199,0.35)",
    },
  }}
>
  {scanning ? "Scanning..." : "Run Safety Scan"}
</Button>


            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Refresh />}
              onClick={fetchMigrations}
              disabled={loadingMigrations || scanning}
            >
              Refresh
            </Button>

            <Button
              variant="outlined"
              color="inherit"
              onClick={resetScan}
              disabled={scanning}
            >
              Reset
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {scanned && (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr 1fr",
                md: "repeat(4, 1fr)",
              },
              gap: 2,
              mb: 3,
            }}
          >
            {[
              { label: "Passed", value: passedCount, color: "#4ade80" },
              { label: "Warnings", value: warningCount, color: "#facc15" },
              { label: "Failed", value: failedCount, color: "#f87171" },
              { label: "Not Checked", value: notCheckedCount, color: "#94a3b8" },
            ].map((item) => (
              <Card key={item.label} sx={panelStyle}>
                <CardContent>
                  <Typography color="text.secondary" variant="body2">
                    {item.label}
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={700}
                    sx={{ color: item.color, mt: 1 }}
                  >
                    {item.value}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Card sx={{ ...panelStyle, mb: 3 }}>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
              >
                <Typography variant="h6" fontWeight={600}>
                  Safety Assessment
                </Typography>

                <Chip
                  label={overallStatus.replace("_", " ")}
                  color={statusColor(overallStatus)}
                />
              </Stack>

              <Typography
                variant="h3"
                fontWeight={700}
                sx={{ mt: 2, mb: 1 }}
              >
                {score}%
              </Typography>

              <LinearProgress
                variant="determinate"
                value={score}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: "#374151",
                }}
              />

              <Typography
                color="text.secondary"
                variant="body2"
                sx={{ mt: 2 }}
              >
                Score represents the percentage of checks that passed.
                It is not a guarantee that the migration is safe.
              </Typography>

              {checkedAt && (
                <Typography
                  color="text.secondary"
                  variant="caption"
                  sx={{ display: "block", mt: 1 }}
                >
                  Checked at: {new Date(checkedAt).toLocaleString()}
                </Typography>
              )}
            </CardContent>
          </Card>

          <Card sx={{ ...panelStyle, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600}>
                Safety Check Results
              </Typography>

              <Divider sx={{ my: 2, borderColor: "#374151" }} />

              <List>
                {checks.map((check, index) => (
                  <ListItem
                    key={`${check.name}-${index}`}
                    divider={index !== checks.length - 1}
                    sx={{
                      borderColor: "#374151",
                      px: 0,
                      alignItems: "flex-start",
                    }}
                    secondaryAction={
                      <Chip
                        label={check.status.replace("_", " ")}
                        color={statusColor(check.status)}
                        size="small"
                      />
                    }
                  >
                    <ListItemText
                      primary={
                        <Typography fontWeight={600} color="#fff">
                          {check.name}
                        </Typography>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5, pr: 12 }}
                        >
                          {check.message}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>

          <Card sx={panelStyle}>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
              >
                <Typography variant="h6" fontWeight={600}>
                  Production vs Shadow Schema Differences
                </Typography>

                <Chip
                  label={`${schemaDifferences.length} Difference(s)`}
                  color={schemaDifferences.length > 0 ? "warning" : "success"}
                  size="small"
                />
              </Stack>

              <Divider sx={{ my: 2, borderColor: "#374151" }} />

              {schemaDifferences.length === 0 ? (
                <Alert severity="success">
                  No schema differences detected. Both database schemas match.
                </Alert>
              ) : (
                <>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    The backend detected {schemaDifferences.length} schema
                    difference(s). Review them before proceeding with migration.
                  </Alert>

                  <List disablePadding>
                    {schemaDifferences.map((difference, index) => (
                      <ListItem
                        key={`${difference}-${index}`}
                        divider={index !== schemaDifferences.length - 1}
                        sx={{
                          borderColor: "#374151",
                          px: 0,
                          py: 1.5,
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              color="#facc15"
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
            </CardContent>
          </Card>
        </>
      )}

      {!scanned && !scanning && (
        <Alert severity="info">
          Select a saved migration and click Run Safety Scan to
          retrieve actual safety results from the backend.
        </Alert>
      )}
    </Box>
  );
}
