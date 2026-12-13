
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
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import {
  Refresh,
  CheckCircle,
  Error as ErrorIcon,
  MonitorHeart,
  Storage,
  Dns,
  Cloud,
} from "@mui/icons-material";

import { getRequest } from "../services/api";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #101a2b)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [environment, setEnvironment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastChecked, setLastChecked] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getRequest("/api/health"),
        getRequest("/api/environments/status"),
      ]);

      if (results[0].status === "rejected") {
        throw new Error(
          results[0].reason?.message ||
          "Backend health endpoint is unavailable."
        );
      }

      const healthData = results[0].value;
      const environmentData =
        results[1].status === "fulfilled"
          ? results[1].value
          : null;

      setHealth(healthData);
      setEnvironment(environmentData);
      setLastChecked(new Date());
    } catch (err) {
      setError(err.message || "Unable to retrieve system health.");
      setHealth(null);
      setEnvironment(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHealth();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const getStatus = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (["UP", "CONNECTED", "RUNNING", "HEALTHY"].includes(normalized)) {
      return "success";
    }

    if (["DOWN", "DISCONNECTED", "FAILED", "ERROR"].includes(normalized)) {
      return "error";
    }

    return "warning";
  };

  const services = [
    {
      name: "Spring Boot Backend",
      description: "Application server and REST API",
      icon: <Dns />,
      status: health ? "UP" : "UNKNOWN",
    },
    {
      name: "Production Database",
      description: "MySQL productiondb connection",
      icon: <Storage />,
      status: environment?.productionDatabase?.status || "UNKNOWN",
    },
    {
      name: "Shadow Database",
      description: "MySQL shadowdb connection",
      icon: <Storage />,
      status: environment?.shadowDatabase?.status || "UNKNOWN",
    },
    {
      name: "Docker Engine",
      description: "Container runtime availability",
      icon: <Cloud />,
      status: environment?.docker?.status || "UNKNOWN",
    },
    {
      name: "Kafka",
      description: "Event streaming broker",
      icon: <Dns />,
      status: "NOT VERIFIED",
    },
    {
      name: "Debezium CDC",
      description: "Database change data capture",
      icon: <MonitorHeart />,
      status: "NOT VERIFIED",
    },
  ];

  const connectedCount = services.filter(
    (service) => getStatus(service.status) === "success"
  ).length;

  const overallStatus = loading
    ? "CHECKING"
    : error
      ? "ERROR"
      : connectedCount === services.length
        ? "HEALTHY"
        : "PARTIAL";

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
            System Health
          </Typography>
          <Typography color="gray" mt={0.5}>
            Live status of ShadowBase services and infrastructure.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchHealth}
          disabled={loading}
          sx={{ color: "#90caf9", borderColor: "#90caf9" }}
        >
          Refresh
        </Button>
      </Stack>

      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Box>
              <Typography color="gray" variant="body2">
                Overall System Status
              </Typography>

              <Typography variant="h4" fontWeight={700} mt={1}>
                {overallStatus}
              </Typography>

              <Typography color="gray" variant="body2" mt={1}>
                {connectedCount} of {services.length} services verified as connected.
              </Typography>
            </Box>

            {loading ? (
              <CircularProgress />
            ) : (
              <Chip
                label={overallStatus}
                color={
                  overallStatus === "HEALTHY"
                    ? "success"
                    : overallStatus === "ERROR"
                      ? "error"
                      : "warning"
                }
              />
            )}
          </Stack>

          {lastChecked && (
            <Typography color="gray" variant="caption" display="block" mt={2}>
              Last checked: {lastChecked.toLocaleString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2}>
        {services.map((service) => {
          const color = getStatus(service.status);

          return (
            <Grid item xs={12} sm={6} md={4} key={service.name}>
              <Card sx={{ ...panelStyle, height: "100%" }}>
                <CardContent>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                  >
                    <Box sx={{ color: "#90caf9", fontSize: 30 }}>
                      {service.icon}
                    </Box>

                    {color === "success" ? (
                      <CheckCircle color="success" />
                    ) : color === "error" ? (
                      <ErrorIcon color="error" />
                    ) : (
                      <Chip label={service.status} color="warning" size="small" />
                    )}
                  </Stack>

                  <Typography variant="h6" fontWeight={600}>
                    {service.name}
                  </Typography>

                  <Typography color="gray" variant="body2" mt={0.5}>
                    {service.description}
                  </Typography>

                  <Divider
                    sx={{
                      my: 2,
                      borderColor: "rgba(255,255,255,0.1)",
                    }}
                  />

                  <Chip label={service.status} color={color} size="small" />
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Typography color="gray" variant="caption" display="block" mt={3}>
        Kafka and Debezium are marked NOT VERIFIED because their live
        connectivity has not yet been confirmed.
      </Typography>
    </Box>
  );
}
