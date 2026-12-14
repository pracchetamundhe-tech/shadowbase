
import { Card, CardContent, Typography, Box, Chip } from "@mui/material";

function SystemHealthPanel({ backendOnline, environment }) {
  const getDatabaseStatus = (database) => {
    const status = String(database?.status || "").toUpperCase();

    if (status === "CONNECTED") return "Online";
    if (status === "DISCONNECTED") return "Offline";

    return "Not Verified";
  };

  const getDockerStatus = () => {
    const status = String(environment?.docker?.status || "").toUpperCase();

    if (status === "CONNECTED") return "Online";
    if (status === "DISCONNECTED") return "Offline";

    return "Not Verified";
  };

  const productionStatus = getDatabaseStatus(
    environment?.productionDatabase
  );

  const shadowStatus = getDatabaseStatus(
    environment?.shadowDatabase
  );

  const dockerStatus = getDockerStatus();
  const dockerVersion = environment?.docker?.version || "Not available";

  const healthItems = [
    {
      name: "Backend API",
      status: backendOnline ? "Online" : "Offline",
      description: backendOnline
        ? "Spring Boot server is responding"
        : "Spring Boot server is not connected",
    },
    {
      name: "Production Database",
      status: productionStatus,
      description:
        productionStatus === "Online"
          ? "MySQL production database is connected"
          : productionStatus === "Offline"
            ? "MySQL production database is disconnected"
            : "Production database status is not available",
    },
    {
      name: "Shadow Database",
      status: shadowStatus,
      description:
        shadowStatus === "Online"
          ? "MySQL shadow database is connected"
          : shadowStatus === "Offline"
            ? "MySQL shadow database is disconnected"
            : "Shadow database status is not available",
    },
    {
      name: "CDC Stream",
      status: "Not Verified",
      description: "Kafka / Debezium connectivity has not yet been verified",
    },
  ];

  const getStatusStyle = (status) => {
    if (status === "Online") {
      return {
        color: "#ffffff",
        backgroundColor: "#2e7d32",
        fontWeight: 700,
      };
    }

    if (status === "Offline") {
      return {
        color: "#ffffff",
        backgroundColor: "#d32f2f",
        fontWeight: 700,
      };
    }

    return {
      color: "#ffffff",
      backgroundColor: "#ed6c02",
      fontWeight: 700,
    };
  };

  return (
    <Box sx={{ width: "100%", mt: 3, mb: 3 }}>
      <Typography variant="h5" fontWeight="bold" color="white" sx={{ mb: 0.5 }}>
        System Health
      </Typography>

      <Typography variant="body2" color="#94a3b8" sx={{ mb: 2 }}>
        Connection and service monitoring
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        {healthItems.map((item) => (
          <Card
            key={item.name}
            sx={{
              background: "linear-gradient(145deg, #111c2e, #0b1423)",
              border: "1px solid #263850",
              borderRadius: 3,
              color: "white",
            }}
          >
            <CardContent>
              <Typography fontWeight="bold" sx={{ mb: 1 }}>
                {item.name}
              </Typography>

              <Chip
                label={item.status}
                size="small"
                sx={{
                  ...getStatusStyle(item.status),
                  mb: 1.5,
                  borderRadius: 2,
                }}
              />

              <Typography variant="body2" color="#94a3b8">
                {item.description}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Typography
        variant="h5"
        fontWeight="bold"
        color="white"
        sx={{ mt: 4, mb: 0.5 }}
      >
        Container Status
      </Typography>

      <Typography variant="body2" color="#94a3b8" sx={{ mb: 2 }}>
        Docker Engine and shadow database environment
      </Typography>

      <Card
        sx={{
          background: "linear-gradient(145deg, #111c2e, #0b1423)",
          border: "1px solid #263850",
          borderRadius: 3,
          color: "white",
        }}
      >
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
              <Typography variant="h6" fontWeight="bold">
                Docker Engine
              </Typography>

              <Typography variant="body2" color="#94a3b8" sx={{ mt: 1 }}>
                Docker Version: {dockerVersion}
              </Typography>

              <Typography variant="body2" color="#94a3b8" sx={{ mt: 0.5 }}>
                Shadow Database: {shadowStatus}
              </Typography>

              <Typography variant="body2" color="#94a3b8" sx={{ mt: 0.5 }}>
                Container ID: Not provided by backend
              </Typography>
            </Box>

            <Chip
              label={dockerStatus}
              size="small"
              sx={{
                ...getStatusStyle(dockerStatus),
                border: "1px solid #263850",
              }}
            />
          </Box>

          <Typography variant="body2" color="#94a3b8" sx={{ mt: 2 }}>
            Docker Engine status is reported by the backend environment
            monitoring endpoint.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default SystemHealthPanel;
