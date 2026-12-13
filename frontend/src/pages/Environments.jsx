import { useCallback, useEffect, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";

import {
  Storage,
  Refresh,
  Dns,
  Timeline,
  Radio,
  Settings,
} from "@mui/icons-material";

import { getEnvironmentStatus } from "../services/api";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
  width: "100%",
  minWidth: 0,
};

function StatusChip({ status }) {
  const normalized = (status || "UNKNOWN").toUpperCase();

  const color =
    normalized === "CONNECTED" || normalized === "UP"
      ? "success"
      : normalized === "DISCONNECTED" || normalized === "DOWN"
        ? "error"
        : "warning";

  const label =
    normalized === "CONNECTED"
      ? "Connected"
      : normalized === "DISCONNECTED"
        ? "Disconnected"
        : normalized === "UP"
          ? "Running"
          : normalized === "DOWN"
            ? "Down"
            : "Not checked";

  return <Chip label={label} color={color} size="small" />;
}

function Environments() {
  const [environment, setEnvironment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastChecked, setLastChecked] = useState(null);

  const fetchEnvironmentStatus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getEnvironmentStatus();
      console.log("Environment API response:", response);
      console.log("Docker status:", response?.docker);

      setEnvironment(response);
      setLastChecked(new Date());
    } catch (err) {
      setError(err.message || "Unable to retrieve environment status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEnvironmentStatus();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchEnvironmentStatus]);

  const production = environment?.productionDatabase;
  const shadow = environment?.shadowDatabase;
  const backend = environment?.backend;
  const docker = environment?.docker;

  const services = [
    {
      name: "Docker Engine",
      description: "Docker container management",
      status: docker?.status,
      version: docker?.version,
      icon: <Dns />,
    },
    {
      name: "Debezium CDC",
      description: "Database change data capture",
      status: "NOT_CHECKED",
      icon: <Timeline />,
    },
    {
      name: "Kafka",
      description: "Change event streaming",
      status: "NOT_CHECKED",
      icon: <Radio />,
    },
  ];

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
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
            Environments
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
            Manage and monitor your production and shadow database environments.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={
            loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Refresh />
            )
          }
          onClick={fetchEnvironmentStatus}
          disabled={loading}
          sx={{
            color: "#93c5fd",
            borderColor: "#475569",
            "&:hover": { borderColor: "#93c5fd" },
          }}
        >
          {loading ? "Checking..." : "Refresh"}
        </Button>
      </Box>

      {error && (
        <Card
          sx={{
            ...panelStyle,
            mb: 3,
            borderColor: "#ef4444",
          }}
        >
          <CardContent>
            <Typography color="#fca5a5" fontWeight={600}>
              Unable to load environment status
            </Typography>

            <Typography color="#cbd5e1" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>

            <Button
              onClick={fetchEnvironmentStatus}
              sx={{ mt: 1, color: "#93c5fd" }}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        <Card sx={{ ...panelStyle, minHeight: 230 }}>
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Storage sx={{ color: "#38bdf8", fontSize: 32 }} />
              <StatusChip status={production?.status} />
            </Box>

            <Typography color="#94a3b8" variant="body2" fontWeight={700}>
              SOURCE ENVIRONMENT
            </Typography>

            <Typography variant="h5" fontWeight="bold" sx={{ mt: 1 }}>
              Production MySQL
            </Typography>

            <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
              Primary database receiving live application traffic.
            </Typography>

            <Divider sx={{ borderColor: "#293b55", my: 2 }} />

            <Typography variant="caption" color="#94a3b8">
              Database: {production?.database || "productiondb"}
            </Typography>

            <Typography variant="caption" color="#94a3b8" display="block">
              Connection: {production?.status || "Not checked"}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ ...panelStyle, minHeight: 230 }}>
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Dns sx={{ color: "#a78bfa", fontSize: 32 }} />
              <StatusChip status={shadow?.status} />
            </Box>

            <Typography color="#94a3b8" variant="body2" fontWeight={700}>
              TESTING ENVIRONMENT
            </Typography>

            <Typography variant="h5" fontWeight="bold" sx={{ mt: 1 }}>
              Shadow MySQL
            </Typography>

            <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
              Isolated database for safely testing schema migrations.
            </Typography>

            <Divider sx={{ borderColor: "#293b55", my: 2 }} />

            <Typography variant="caption" color="#94a3b8">
              Database: {shadow?.database || "shadowdb"}
            </Typography>

            <Typography variant="caption" color="#94a3b8" display="block">
              Connection: {shadow?.status || "Not checked"}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
        Infrastructure Services
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        {services.map((service) => (
          <Card key={service.name} sx={panelStyle}>
            <CardContent sx={{ p: 2.5 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Box sx={{ color: "#38bdf8" }}>{service.icon}</Box>

                <StatusChip status={service.status} />
              </Box>

              <Typography fontWeight="bold">{service.name}</Typography>

              <Typography variant="body2" color="#94a3b8" sx={{ mt: 1 }}>
                {service.description}
              </Typography>

              {service.version && (
                <Typography
                  variant="caption"
                  color="#38bdf8"
                  display="block"
                  sx={{ mt: 1 }}
                >
                  Version: {service.version}
                </Typography>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>

      <Card sx={panelStyle}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Settings sx={{ color: "#38bdf8" }} />

            <Typography variant="h6" fontWeight="bold">
              Environment Configuration
            </Typography>
          </Box>

          <Typography color="#94a3b8" sx={{ mt: 1, mb: 3 }}>
            Live connectivity checks are available for the backend, Docker
            Engine, and both MySQL databases. Kafka and Debezium integrations
            are pending.
          </Typography>

          <Divider sx={{ borderColor: "#293b55", mb: 2 }} />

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
              <Typography color="white" fontWeight={600}>
                Backend API
              </Typography>

              <Typography variant="body2" color="#94a3b8">
                Spring Boot service
              </Typography>
            </Box>

            <StatusChip status={backend?.status} />
          </Box>

          <Divider sx={{ borderColor: "#293b55", my: 2 }} />

          <Typography variant="body2" color="#94a3b8">
            Last checked:{" "}
            {lastChecked ? lastChecked.toLocaleTimeString() : "Not checked yet"}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Environments;
