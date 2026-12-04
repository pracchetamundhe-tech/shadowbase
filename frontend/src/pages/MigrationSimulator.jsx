
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

const initialSteps = [
  { id: 1, name: "Migration Script Validation", status: "Pending" },
  { id: 2, name: "Shadow Database Preparation", status: "Pending" },
  { id: 3, name: "Query Traffic Replay", status: "Pending" },
  { id: 4, name: "Schema Compatibility Check", status: "Pending" },
  { id: 5, name: "Final Migration Assessment", status: "Pending" },
];

const panelStyle = {
  background: "linear-gradient(145deg, #111827, #172033)",
  border: "1px solid #263449",
  borderRadius: 3,
  color: "#e2e8f0",
};

export default function MigrationSimulator() {
  const [steps, setSteps] = useState(initialSteps);
  const [simulationStarted, setSimulationStarted] = useState(false);
  const [simulationComplete, setSimulationComplete] = useState(false);

  const completedSteps = steps.filter(
    (step) => step.status === "Completed"
  ).length;

  const progress = (completedSteps / steps.length) * 100;

  const runSimulation = () => {
    setSimulationStarted(true);
    setSimulationComplete(false);

    setSteps(
      initialSteps.map((step) => ({
        ...step,
        status: "Completed",
      }))
    );

    setSimulationComplete(true);
  };

  const resetSimulation = () => {
    setSteps(initialSteps);
    setSimulationStarted(false);
    setSimulationComplete(false);
  };

  const getStatusColor = (status) => {
    if (status === "Completed") return "success";
    if (status === "Failed") return "error";
    return "default";
  };

  return (
    <Box sx={{ width: "100%", color: "#e2e8f0" }}>
      {/* Heading */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Migration Simulator
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 1 }}>
          Test migration operations in a simulated shadow environment
          before production deployment.
        </Typography>
      </Box>

      {/* Migration Information */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Simulation Overview
          </Typography>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3,
            }}
          >
            <Box sx={{ flex: "1 1 180px" }}>
              <Typography color="#94a3b8" variant="body2">
                Source Database
              </Typography>
              <Typography fontWeight="bold">
                Production MySQL
              </Typography>
            </Box>

            <Box sx={{ flex: "1 1 180px" }}>
              <Typography color="#94a3b8" variant="body2">
                Target Database
              </Typography>
              <Typography fontWeight="bold">
                Shadow MySQL
              </Typography>
            </Box>

            <Box sx={{ flex: "1 1 180px" }}>
              <Typography color="#94a3b8" variant="body2">
                Migration Type
              </Typography>
              <Typography fontWeight="bold">
                Schema Migration
              </Typography>
            </Box>

            <Box sx={{ flex: "1 1 180px" }}>
              <Typography color="#94a3b8" variant="body2">
                Current Status
              </Typography>

              <Chip
                label={
                  simulationComplete
                    ? "Completed"
                    : simulationStarted
                    ? "Running"
                    : "Not Started"
                }
                color={simulationComplete ? "success" : "default"}
                size="small"
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Simulation Progress */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Typography variant="h6" fontWeight="bold">
              Simulation Progress
            </Typography>

            <Typography color="#38bdf8" fontWeight="bold">
              {Math.round(progress)}%
            </Typography>
          </Box>

          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              mt: 2,
              height: 9,
              borderRadius: 5,
              backgroundColor: "#334155",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#0d9488",
              },
            }}
          />

          <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
            {completedSteps} of {steps.length} validation steps completed
          </Typography>
        </CardContent>
      </Card>

      {/* Simulation Steps */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Simulation Steps
          </Typography>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          <List disablePadding>
            {steps.map((step, index) => (
              <Box key={step.id}>
                <ListItem
                  sx={{
                    px: 0,
                    py: 1.5,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <ListItemText
                    primary={step.name}
                    primaryTypographyProps={{
                      color: "#e2e8f0",
                      fontWeight: 500,
                    }}
                    secondary={`Step ${step.id}`}
                    secondaryTypographyProps={{
                      color: "#64748b",
                    }}
                  />

                  <Chip
                    label={step.status}
                    color={getStatusColor(step.status)}
                    size="small"
                  />
                </ListItem>

                {index !== steps.length - 1 && (
                  <Divider sx={{ borderColor: "#263449" }} />
                )}
              </Box>
            ))}
          </List>

          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              mt: 2,
            }}
          >
            <Button
              variant="contained"
              onClick={runSimulation}
              disabled={simulationComplete}
              sx={{
                background: "#0d9488",
                textTransform: "none",
                "&:hover": { background: "#0f766e" },
              }}
            >
              Run Simulation
            </Button>

            <Button
              variant="outlined"
              onClick={resetSimulation}
              sx={{
                color: "#cbd5e1",
                borderColor: "#475569",
                textTransform: "none",
              }}
            >
              Reset Simulation
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Simulation Result */}
      <Card sx={panelStyle}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Simulation Results
          </Typography>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          {!simulationComplete ? (
            <Typography color="#94a3b8">
              Run the simulation to view the migration assessment.
            </Typography>
          ) : (
            <Box>
              <Chip
                label="DEMO: SIMULATION PASSED"
                color="success"
                sx={{ mb: 2 }}
              />

              <Typography color="#4ade80" fontWeight="bold">
                All validation steps completed successfully.
              </Typography>

              <Typography color="#94a3b8" sx={{ mt: 1 }}>
                The simulated migration passed the demo validation
                workflow. Actual database compatibility and query
                replay checks require backend integration.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
