
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  Grid,
} from "@mui/material";

import Refresh from "@mui/icons-material/Refresh";
import Storage from "@mui/icons-material/Storage";
import Cloud from "@mui/icons-material/Cloud";
import Hub from "@mui/icons-material/Hub";
import Api from "@mui/icons-material/Api";
import MonitorHeart from "@mui/icons-material/MonitorHeart";

const services = [
  {
    name: "Production MySQL",
    description: "Source database connection",
    icon: <Storage />,
    status: "Not Connected",
  },
  {
    name: "Shadow MySQL",
    description: "Temporary shadow database",
    icon: <Storage />,
    status: "Not Created",
  },
  {
    name: "Docker",
    description: "Container management",
    icon: <Cloud />,
    status: "Not Verified",
  },
  {
    name: "Kafka",
    description: "Event streaming platform",
    icon: <Hub />,
    status: "Inactive",
  },
  {
    name: "Debezium CDC",
    description: "Database change capture",
    icon: <Hub />,
    status: "Inactive",
  },
  {
    name: "Spring Boot API",
    description: "Backend service connection",
    icon: <Api />,
    status: "Not Connected",
  },
];

const panelStyle = {
  background: "linear-gradient(145deg, #111827, #172033)",
  border: "1px solid #263449",
  borderRadius: 3,
  color: "#e2e8f0",
};

export default function SystemHealth() {
  const [lastChecked, setLastChecked] = useState(
    "Not checked yet"
  );

  const handleRefresh = () => {
    setLastChecked(new Date().toLocaleTimeString());
  };

  return (
    <Box sx={{ width: "100%", color: "#e2e8f0" }}>
      {/* Heading */}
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
            System Health
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 1 }}>
            Monitor ShadowBase infrastructure and service availability.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          sx={{
            color: "#cbd5e1",
            borderColor: "#475569",
            textTransform: "none",
          }}
        >
          Refresh Status
        </Button>
      </Box>

      {/* Overall Status */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <MonitorHeart sx={{ fontSize: 38, color: "#fbbf24" }} />

            <Box>
              <Typography variant="h6" fontWeight="bold">
                Infrastructure Overview
              </Typography>

              <Typography color="#fbbf24" variant="body2">
                Waiting for backend health monitoring
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: "#334155", my: 2 }} />

          <Typography color="#94a3b8" variant="body2">
            Last checked: {lastChecked}
          </Typography>
        </CardContent>
      </Card>

      {/* Service Cards */}
      <Grid container spacing={2}>
        {services.map((service) => (
          <Grid item xs={12} sm={6} md={4} key={service.name}>
            <Card sx={{ ...panelStyle, height: "100%" }}>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Box sx={{ color: "#38bdf8", fontSize: 30 }}>
                    {service.icon}
                  </Box>

                  <Chip
                    label={service.status}
                    size="small"
                    color="warning"
                  />
                </Box>

                <Typography fontWeight="bold" variant="h6">
                  {service.name}
                </Typography>

                <Typography
                  color="#94a3b8"
                  variant="body2"
                  sx={{ mt: 0.5 }}
                >
                  {service.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Monitoring Note */}
      <Card sx={{ ...panelStyle, mt: 3 }}>
        <CardContent>
          <Typography fontWeight="bold">
            Monitoring Information
          </Typography>

          <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
            Service statuses are placeholders. Live health checks,
            container metrics and connection monitoring will be
            available after backend API integration.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
