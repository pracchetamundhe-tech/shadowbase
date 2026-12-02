
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Divider,
} from "@mui/material";

import {
  Storage,
  Refresh,
  Dns,
  Timeline,
  Radio,
  Settings,
} from "@mui/icons-material";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
  width: "100%",
  minWidth: 0,
};

function Environments() {
  const services = [
    {
      name: "Docker Container",
      description: "MySQL sandbox container",
      status: "Not created",
      icon: <Dns />,
    },
    {
      name: "Debezium CDC",
      description: "Database change data capture",
      status: "Inactive",
      icon: <Timeline />,
    },
    {
      name: "Kafka",
      description: "Change event streaming",
      status: "Inactive",
      icon: <Radio />,
    },
  ];

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      {/* Page Heading */}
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
          Environments
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
          Manage and monitor your production and shadow database environments.
        </Typography>
      </Box>

      {/* Environment Summary */}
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
        {/* Production Database */}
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
              <Chip label="Not Connected" color="warning" size="small" />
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

            <Typography variant="caption" color="#64748b">
              Database: MySQL
            </Typography>

            <Typography variant="caption" color="#64748b" display="block">
              Connection: Not configured
            </Typography>
          </CardContent>
        </Card>

        {/* Shadow Database */}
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
              <Chip label="Not Created" color="warning" size="small" />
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

            <Typography variant="caption" color="#64748b">
              Database: MySQL
            </Typography>

            <Typography variant="caption" color="#64748b" display="block">
              Container: Not created
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Infrastructure Services */}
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

                <Chip
                  label={service.status}
                  color="warning"
                  size="small"
                />
              </Box>

              <Typography fontWeight="bold">
                {service.name}
              </Typography>

              <Typography
                variant="body2"
                color="#94a3b8"
                sx={{ mt: 1 }}
              >
                {service.description}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Environment Configuration */}
      <Card sx={panelStyle}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Settings sx={{ color: "#38bdf8" }} />

            <Typography variant="h6" fontWeight="bold">
              Environment Configuration
            </Typography>
          </Box>

          <Typography color="#94a3b8" sx={{ mt: 1, mb: 3 }}>
            Configure database and sandbox settings when backend integration
            is available.
          </Typography>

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
                Environment Setup
              </Typography>

              <Typography variant="body2" color="#64748b">
                Database connections and container settings are not configured.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              disabled
              sx={{ color: "#94a3b8", borderColor: "#475569" }}
            >
              Configure Environment
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Environments;
