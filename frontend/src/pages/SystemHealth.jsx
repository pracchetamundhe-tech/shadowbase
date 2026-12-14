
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

import API_BASE_URL from "../services/api";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #101a2b)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

// Handles both JSON and plain-text backend responses.

const fetchEndpoint = async (endpoint) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json, text/plain",
    },
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      responseText || `Request failed with status ${response.status}`
    );
  }

  const trimmedResponse = responseText.trim();

  // Parse only responses that actually look like JSON.
  if (
    trimmedResponse.startsWith("{") ||
    trimmedResponse.startsWith("[")
  ) {
    try {
      return JSON.parse(trimmedResponse);
    } catch {
      throw new Error(`Invalid JSON response from ${endpoint}`);
    }
  }

  // Return plain-text responses as they are.
  return responseText;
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
        fetchEndpoint("/api/health"),
        fetchEndpoint("/api/environments/status"),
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

      if (!environmentData) {
        setError("Environment status could not be retrieved.");
      }
    } catch (err) {
      setError(err.message || "Unable to retrieve system health.");
      setHealth(null);
      setEnvironment(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialCheck = setTimeout(() => {
      fetchHealth();
    }, 0);

    const refreshInterval = setInterval(() => {
      fetchHealth();
    }, 15000);

    return () => {
      clearTimeout(initialCheck);
      clearInterval(refreshInterval);
    };
  }, []);

  const getStatus = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (
      ["UP", "CONNECTED", "RUNNING", "HEALTHY", "ONLINE"].includes(
        normalized
      )
    ) {
      return "success";
    }

    if (
      ["DOWN", "DISCONNECTED", "FAILED", "ERROR", "OFFLINE"].includes(
        normalized
      )
    ) {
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
    : error && !health
      ? "ERROR"
      : connectedCount === services.length
        ? "HEALTHY"
        : "PARTIAL";

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, color: "#fff" }}>
      {/* Page heading */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 3,
        }}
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
      </Box>

      {/* Overall status */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography color="gray" variant="body2">
                Overall System Status
              </Typography>

              <Typography variant="h4" fontWeight={700} mt={1}>
                {overallStatus}
              </Typography>

              <Typography color="gray" variant="body2" mt={1}>
                {connectedCount} of {services.length} services verified as
                connected.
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
          </Box>

          {lastChecked && (
            <Typography color="gray" variant="caption" display="block" mt={2}>
              Last checked: {lastChecked.toLocaleString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Service cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        {services.map((service) => {
          const color = getStatus(service.status);

          return (
            <Card
              key={service.name}
              sx={{ ...panelStyle, height: "100%" }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Box sx={{ color: "#90caf9", fontSize: 30 }}>
                    {service.icon}
                  </Box>

                  {color === "success" ? (
                    <CheckCircle color="success" />
                  ) : color === "error" ? (
                    <ErrorIcon color="error" />
                  ) : (
                    <Chip
                      label={service.status}
                      size="small"
                      sx={{
                        color: "#fff",
                        backgroundColor: "#ed6c02",
                        fontWeight: 700,
                      }}
                    />
                  )}
                </Box>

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

                <Chip
                  label={service.status}
                  size="small"
                  sx={{
                    color: "#fff",
                    fontWeight: 700,
                    backgroundColor:
                      color === "success"
                        ? "#2e7d32"
                        : color === "error"
                          ? "#d32f2f"
                          : "#ed6c02",
                  }}
                />
              </CardContent>
            </Card>
          );
        })}
      </Box>

      
    </Box>
  );
}
