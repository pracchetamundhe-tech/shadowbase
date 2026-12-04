
import { useState } from "react";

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
} from "@mui/material";

import Security from "@mui/icons-material/Security";
import Refresh from "@mui/icons-material/Refresh";

const initialChecks = [
  {
    id: 1,
    name: "Backup Availability",
    description: "Check whether a database backup is available.",
    status: "Passed",
    risk: "Low",
  },
  {
    id: 2,
    name: "Schema Compatibility",
    description: "Check compatibility between production and shadow schemas.",
    status: "Passed",
    risk: "Low",
  },
  {
    id: 3,
    name: "Destructive SQL Operations",
    description: "Identify DROP, DELETE and other potentially destructive operations.",
    status: "Warning",
    risk: "High",
  },
  {
    id: 4,
    name: "Constraint Validation",
    description: "Check whether database constraints may cause migration failures.",
    status: "Passed",
    risk: "Low",
  },
  {
    id: 5,
    name: "Data Loss Assessment",
    description: "Identify changes that could result in data loss.",
    status: "Warning",
    risk: "Medium",
  },
];

const panelStyle = {
  background: "linear-gradient(145deg, #111827, #172033)",
  border: "1px solid #263449",
  borderRadius: 3,
  color: "#e2e8f0",
};

export default function MigrationSafety() {
  const [checks, setChecks] = useState(initialChecks);
  const [scanned, setScanned] = useState(false);

  const passedCount = checks.filter(
    (check) => check.status === "Passed"
  ).length;

  const warningCount = checks.filter(
    (check) => check.status === "Warning"
  ).length;

  const runScan = () => {
    setChecks(initialChecks);
    setScanned(true);
  };

  const resetScan = () => {
    setChecks(initialChecks);
    setScanned(false);
  };

  const statusColor = (status) =>
    status === "Passed" ? "success" : "warning";

  const riskColor = (risk) => {
    if (risk === "High") return "#f87171";
    if (risk === "Medium") return "#fbbf24";
    return "#4ade80";
  };

  return (
    <Box sx={{ width: "100%", color: "#e2e8f0" }}>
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
          <Typography variant="h4" fontWeight="bold">
            Migration Safety
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 1 }}>
            Identify potential risks before deploying database migrations.
          </Typography>
        </Box>

        <Chip
          icon={<Security />}
          label="SAFETY CHECKS"
          sx={{ background: "#172554", color: "#93c5fd" }}
        />
      </Box>

      {/* Summary */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
        {[
          { label: "Total Checks", value: checks.length, color: "#38bdf8" },
          { label: "Passed", value: passedCount, color: "#4ade80" },
          { label: "Warnings", value: warningCount, color: "#fbbf24" },
        ].map((item) => (
          <Card
            key={item.label}
            sx={{ ...panelStyle, flex: "1 1 150px" }}
          >
            <CardContent>
              <Typography color="#94a3b8" variant="body2">
                {item.label}
              </Typography>

              <Typography
                variant="h4"
                fontWeight="bold"
                sx={{ color: item.color, mt: 1 }}
              >
                {item.value}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Safety Score */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Safety Assessment
          </Typography>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography color="#94a3b8">
              Checks Passed
            </Typography>

            <Typography color="#38bdf8" fontWeight="bold">
              {Math.round((passedCount / checks.length) * 100)}%
            </Typography>
          </Box>

          <LinearProgress
            variant="determinate"
            value={(passedCount / checks.length) * 100}
            sx={{
              height: 9,
              borderRadius: 5,
              backgroundColor: "#334155",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#0d9488",
              },
            }}
          />

          <Typography color="#94a3b8" variant="body2" sx={{ mt: 2 }}>
            {scanned
              ? "Demo safety scan completed. Review warnings before deployment."
              : "Run a safety scan to review migration risks."}
          </Typography>
        </CardContent>
      </Card>

      {/* Individual Checks */}
      <Card sx={panelStyle}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Safety Checks
          </Typography>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          <List disablePadding>
            {checks.map((check, index) => (
              <Box key={check.id}>
                <ListItem
                  sx={{
                    px: 0,
                    py: 1.5,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  <ListItemText
                    primary={check.name}
                    secondary={check.description}
                    primaryTypographyProps={{
                      color: "#e2e8f0",
                      fontWeight: 600,
                    }}
                    secondaryTypographyProps={{
                      color: "#94a3b8",
                    }}
                  />

                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      sx={{ color: riskColor(check.risk) }}
                    >
                      {check.risk} Risk
                    </Typography>

                    <Chip
                      label={check.status}
                      color={statusColor(check.status)}
                      size="small"
                    />
                  </Box>
                </ListItem>

                {index !== checks.length - 1 && (
                  <Divider sx={{ borderColor: "#263449" }} />
                )}
              </Box>
            ))}
          </List>

          <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              onClick={runScan}
              sx={{
                background: "#0d9488",
                textTransform: "none",
                "&:hover": { background: "#0f766e" },
              }}
            >
              Run Safety Scan
            </Button>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={resetScan}
              sx={{
                color: "#cbd5e1",
                borderColor: "#475569",
                textTransform: "none",
              }}
            >
              Reset
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
