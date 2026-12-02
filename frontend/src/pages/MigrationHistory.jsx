
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";

const migrations = [
  {
    id: "MIG-001",
    name: "Create Users Table",
    operation: "CREATE TABLE",
    date: "2026-12-01",
    duration: "2.4 sec",
    status: "Success",
    sql: "CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(100));",
    error: "",
  },
  {
    id: "MIG-002",
    name: "Add Email Column",
    operation: "ALTER TABLE",
    date: "2026-12-01",
    duration: "1.8 sec",
    status: "Success",
    sql: "ALTER TABLE users ADD COLUMN email VARCHAR(150);",
    error: "",
  },
  {
    id: "MIG-003",
    name: "Add Unique Constraint",
    operation: "ALTER TABLE",
    date: "2026-11-30",
    duration: "3.2 sec",
    status: "Failed",
    sql: "ALTER TABLE users ADD CONSTRAINT unique_email UNIQUE(email);",
    error: "Duplicate email values found in the users table.",
  },
  {
    id: "MIG-004",
    name: "Create Orders Table",
    operation: "CREATE TABLE",
    date: "2026-11-29",
    duration: "2.1 sec",
    status: "Success",
    sql: "CREATE TABLE orders (id INT PRIMARY KEY, user_id INT);",
    error: "",
  },
  {
    id: "MIG-005",
    name: "Add Index to Users",
    operation: "CREATE INDEX",
    date: "2026-11-28",
    duration: "1.5 sec",
    status: "Failed",
    sql: "CREATE INDEX idx_users_email ON users(email);",
    error: "Index creation failed during schema validation.",
  },
];

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
};

function MigrationHistory() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedMigration, setSelectedMigration] = useState(null);

  const successfulCount = migrations.filter(
    (item) => item.status === "Success"
  ).length;

  const failedCount = migrations.filter(
    (item) => item.status === "Failed"
  ).length;

  const filteredMigrations = migrations.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.operation.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    if (status === "Success") return "success";
    if (status === "Failed") return "error";
    return "warning";
  };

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
          Migration History
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
          Track, search, and review your previous database migrations.
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card sx={panelStyle}>
          <CardContent>
            <Typography color="#94a3b8" variant="body2">
              TOTAL MIGRATIONS
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
              {migrations.length}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={panelStyle}>
          <CardContent>
            <Typography color="#4ade80" variant="body2">
              SUCCESSFUL MIGRATIONS
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
              {successfulCount}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={panelStyle}>
          <CardContent>
            <Typography color="#f87171" variant="body2">
              FAILED MIGRATIONS
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
              {failedCount}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Search and Filter */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
            Migration Records
          </Typography>

          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <TextField
              size="small"
              placeholder="Search by ID, name or operation..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                flex: 1,
                minWidth: { xs: "100%", sm: 250 },
                "& .MuiOutlinedInput-root": {
                  color: "white",
                  "& fieldset": { borderColor: "#475569" },
                  "&:hover fieldset": { borderColor: "#38bdf8" },
                },
              }}
            />

            <TextField
              select
              size="small"
              label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              sx={{
                minWidth: 180,
                "& .MuiInputLabel-root": { color: "#94a3b8" },
                "& .MuiOutlinedInput-root": {
                  color: "white",
                  "& fieldset": { borderColor: "#475569" },
                },
                "& .MuiSvgIcon-root": { color: "#94a3b8" },
              }}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Success">Success</MenuItem>
              <MenuItem value="Failed">Failed</MenuItem>
            </TextField>
          </Box>
        </CardContent>
      </Card>

      {/* Migration Table */}
      <TableContainer
        component={Paper}
        sx={{
          ...panelStyle,
          overflowX: "auto",
        }}
      >
        <Table sx={{ minWidth: 750 }}>
          <TableHead>
            <TableRow sx={{ background: "#22334a" }}>
              {[
                "Migration ID",
                "Migration Name",
                "Operation",
                "Date",
                "Duration",
                "Status",
                "Action",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{ color: "#cbd5e1", fontWeight: "bold" }}
                >
                  {heading}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredMigrations.map((migration) => (
              <TableRow
                key={migration.id}
                hover
                sx={{
                  "&:hover": { background: "#22334a !important" },
                }}
              >
                <TableCell sx={{ color: "#38bdf8" }}>
                  {migration.id}
                </TableCell>

                <TableCell sx={{ color: "white" }}>
                  {migration.name}
                </TableCell>

                <TableCell sx={{ color: "#94a3b8" }}>
                  {migration.operation}
                </TableCell>

                <TableCell sx={{ color: "#94a3b8" }}>
                  {migration.date}
                </TableCell>

                <TableCell sx={{ color: "#94a3b8" }}>
                  {migration.duration}
                </TableCell>

                <TableCell>
                  <Chip
                    label={migration.status}
                    color={getStatusColor(migration.status)}
                    size="small"
                  />
                </TableCell>

                <TableCell>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => setSelectedMigration(migration)}
                    sx={{
                      color: "#38bdf8",
                      borderColor: "#38bdf8",
                      textTransform: "none",
                    }}
                  >
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {filteredMigrations.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  align="center"
                  sx={{ color: "#94a3b8", py: 4 }}
                >
                  No migration records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Selected Migration Details */}
      {selectedMigration && (
        <Card sx={{ ...panelStyle, mt: 3 }}>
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
              <Typography variant="h6" fontWeight="bold">
                Migration Details
              </Typography>

              <Button
                size="small"
                onClick={() => setSelectedMigration(null)}
                sx={{ color: "#94a3b8" }}
              >
                Close
              </Button>
            </Box>

            <Typography color="#38bdf8" fontWeight="bold">
              {selectedMigration.id} — {selectedMigration.name}
            </Typography>

            <Typography color="#94a3b8" variant="body2" sx={{ mt: 1 }}>
              Operation: {selectedMigration.operation}
            </Typography>

            <Typography color="#94a3b8" variant="body2">
              Execution time: {selectedMigration.duration}
            </Typography>

            <Typography color="#94a3b8" variant="body2" sx={{ mt: 2, mb: 1 }}>
              SQL Statement
            </Typography>

            <Box
              sx={{
                background: "#0b1423",
                border: "1px solid #293b55",
                borderRadius: 2,
                p: 2,
                overflowX: "auto",
              }}
            >
              <Typography
                component="pre"
                sx={{
                  color: "#7dd3fc",
                  fontSize: 13,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  m: 0,
                }}
              >
                {selectedMigration.sql}
              </Typography>
            </Box>

            {selectedMigration.status === "Failed" && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid #7f1d1d",
                  borderRadius: 2,
                }}
              >
                <Typography color="#f87171" fontWeight="bold">
                  Error Details
                </Typography>

                <Typography color="#fca5a5" variant="body2" sx={{ mt: 1 }}>
                  {selectedMigration.error}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      <Typography
        variant="caption"
        color="#64748b"
        sx={{ display: "block", mt: 2 }}
      >
        Showing sample migration records. Actual history will be loaded from
        the backend after API integration.
      </Typography>
    </Box>
  );
}

export default MigrationHistory;
