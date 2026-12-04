
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Select,
  MenuItem,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Divider,
} from "@mui/material";

import {
  CheckCircle,
  Error,
  Speed,
  Refresh,
  Download,
  Analytics,
} from "@mui/icons-material";

const migrationData = [
  { name: "Add users table", status: "Success", duration: "2.4 sec", date: "Dec 04, 2026" },
  { name: "Update orders schema", status: "Success", duration: "3.1 sec", date: "Dec 03, 2026" },
  { name: "Drop old column", status: "Failed", duration: "1.2 sec", date: "Dec 02, 2026" },
  { name: "Add index to products", status: "Success", duration: "1.8 sec", date: "Dec 01, 2026" },
  { name: "Modify customer table", status: "Success", duration: "2.9 sec", date: "Nov 30, 2026" },
];

const weeklyData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 85 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 95 },
  { day: "Sun", value: 60 },
];

const cardStyle = {
  background: "linear-gradient(145deg, #17263b, #101c2e)",
  border: "1px solid #263b55",
  borderRadius: "14px",
  color: "#e2e8f0",
  height: "100%",
};

function MigrationAnalytics() {
  const [period, setPeriod] = useState("7 Days");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const handleRefresh = () => {
    setLastUpdated(new Date());
  };

  const handleExport = () => {
    const csv = [
      ["Migration Name", "Status", "Duration", "Date"],
      ...migrationData.map((item) => [
        item.name,
        item.status,
        item.duration,
        item.date,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "shadowbase-migration-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const metrics = [
    {
      title: "Total Migrations",
      value: "128",
      change: "+12.5%",
      icon: <Analytics />,
      color: "#38bdf8",
    },
    {
      title: "Successful Migrations",
      value: "119",
      change: "92.9%",
      icon: <CheckCircle />,
      color: "#4ade80",
    },
    {
      title: "Failed Migrations",
      value: "9",
      change: "7.1%",
      icon: <Error />,
      color: "#f87171",
    },
    {
      title: "Average Duration",
      value: "2.8 sec",
      change: "-8.2%",
      icon: <Speed />,
      color: "#c084fc",
    },
  ];

  return (
    <Box sx={{ color: "#e2e8f0", width: "100%" }}>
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
          <Typography variant="h4" fontWeight={800}>
            Migration Analytics
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 1 }}>
            Track migration performance, success rates and execution trends.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            sx={{ color: "#38bdf8", borderColor: "#25617d" }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExport}
            sx={{ bgcolor: "#0284c7" }}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Chip
          label="DEMO DATA — Backend not connected"
          size="small"
          sx={{ bgcolor: "#302718", color: "#fbbf24" }}
        />

        <Typography
          variant="caption"
          color="#64748b"
          sx={{ display: "block", mt: 1 }}
        >
          Last refreshed: {lastUpdated.toLocaleTimeString()}
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {metrics.map((metric) => (
          <Grid item xs={12} sm={6} lg={3} key={metric.title}>
            <Card sx={cardStyle}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography color="#94a3b8" variant="body2">
                    {metric.title}
                  </Typography>

                  <Box sx={{ color: metric.color }}>
                    {metric.icon}
                  </Box>
                </Box>

                <Typography variant="h4" fontWeight={800} sx={{ mt: 2 }}>
                  {metric.value}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ color: metric.color, mt: 1 }}
                >
                  {metric.change} from previous period
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Card sx={cardStyle}>
            <CardContent>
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
                  <Typography variant="h6" fontWeight={700}>
                    Migration Activity
                  </Typography>

                  <Typography variant="body2" color="#94a3b8">
                    Migration executions over time
                  </Typography>
                </Box>

                <FormControl size="small">
                  <Select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    sx={{
                      color: "white",
                      minWidth: 110,
                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: "#475569",
                      },
                      ".MuiSvgIcon-root": { color: "white" },
                    }}
                  >
                    <MenuItem value="7 Days">7 Days</MenuItem>
                    <MenuItem value="30 Days">30 Days</MenuItem>
                    <MenuItem value="90 Days">90 Days</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box
                sx={{
                  height: 220,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-around",
                  gap: 2,
                  px: 1,
                  borderBottom: "1px solid #334155",
                }}
              >
                {weeklyData.map((item) => (
                  <Box
                    key={item.day}
                    sx={{
                      flex: 1,
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Typography variant="caption" color="#94a3b8">
                      {item.value}
                    </Typography>

                    <Box
                      sx={{
                        width: "70%",
                        maxWidth: 42,
                        height: `${item.value}%`,
                        minHeight: 8,
                        background:
                          "linear-gradient(180deg, #38bdf8, #0369a1)",
                        borderRadius: "6px 6px 0 0",
                      }}
                    />

                    <Typography variant="caption" color="#94a3b8">
                      {item.day}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Typography
                variant="caption"
                color="#64748b"
                sx={{ mt: 2, display: "block" }}
              >
                Sample activity chart. The selected period is a display filter placeholder.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Migration Success Rate
              </Typography>

              <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
                Overall execution results
              </Typography>

              <Typography
                variant="h3"
                fontWeight={800}
                sx={{ color: "#4ade80", mt: 4, mb: 1 }}
              >
                92.9%
              </Typography>

              <LinearProgress
                variant="determinate"
                value={92.9}
                sx={{
                  height: 12,
                  borderRadius: 10,
                  bgcolor: "#263b55",
                  "& .MuiLinearProgress-bar": {
                    bgcolor: "#4ade80",
                    borderRadius: 10,
                  },
                }}
              />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mt: 3,
                }}
              >
                <Typography color="#4ade80">
                  Successful: 119
                </Typography>

                <Typography color="#f87171">
                  Failed: 9
                </Typography>
              </Box>

              <Divider sx={{ borderColor: "#334155", my: 3 }} />

              <Typography color="#94a3b8" variant="body2">
                Total executions
              </Typography>

              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                128
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card sx={cardStyle}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 2,
                  mb: 2,
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Recent Migration Activity
                  </Typography>

                  <Typography color="#94a3b8" variant="body2">
                    Latest migration execution records
                  </Typography>
                </Box>

                <Chip
                  label="5 Records"
                  sx={{ bgcolor: "#172c43", color: "#38bdf8" }}
                />
              </Box>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      {["Migration", "Status", "Duration", "Date"].map(
                        (heading) => (
                          <TableCell
                            key={heading}
                            sx={{
                              color: "#94a3b8",
                              borderColor: "#334155",
                              fontWeight: 700,
                            }}
                          >
                            {heading}
                          </TableCell>
                        )
                      )}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {migrationData.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell
                          sx={{ color: "#e2e8f0", borderColor: "#263b55" }}
                        >
                          {item.name}
                        </TableCell>

                        <TableCell sx={{ borderColor: "#263b55" }}>
                          <Chip
                            size="small"
                            label={item.status}
                            sx={{
                              bgcolor:
                                item.status === "Success"
                                  ? "#123b30"
                                  : "#451f28",
                              color:
                                item.status === "Success"
                                  ? "#4ade80"
                                  : "#f87171",
                            }}
                          />
                        </TableCell>

                        <TableCell
                          sx={{ color: "#cbd5e1", borderColor: "#263b55" }}
                        >
                          {item.duration}
                        </TableCell>

                        <TableCell
                          sx={{ color: "#94a3b8", borderColor: "#263b55" }}
                        >
                          {item.date}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default MigrationAnalytics;
