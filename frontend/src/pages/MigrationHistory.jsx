
import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Divider,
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
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from "@mui/material";

import {
  History,
  Search,
  Refresh,
  Visibility,
  CheckCircle,
  Error as ErrorIcon,
  PendingActions,
  Close,
} from "@mui/icons-material";

import { getMigrations } from "../services/api";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #101a2b)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 3,
  color: "#fff",
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
};

const formatDuration = (duration) => {
  if (duration === null || duration === undefined) return "—";

  return duration < 1000
    ? `${duration} ms`
    : `${(duration / 1000).toFixed(2)} s`;
};

const getStatusColor = (status) => {
  switch ((status || "").toUpperCase()) {
    case "COMPLETED":
    case "SUCCESS":
      return "success";
    case "FAILED":
      return "error";
    case "RUNNING":
      return "info";
    case "PENDING":
      return "warning";
    default:
      return "default";
  }
};

export default function MigrationHistory() {
  const [migrations, setMigrations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedMigration, setSelectedMigration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMigrations = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMigrations();

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : [];

      setMigrations(records);
    } catch (err) {
      setError(err.message || "Unable to load migration history.");
      setMigrations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMigrations();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const filteredMigrations = useMemo(() => {
    return migrations.filter((migration) => {
      const name = migration.migrationName || "";
      const sql = migration.sqlQuery || "";
      const status = (migration.status || "").toUpperCase();

      const matchesSearch =
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sql.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [migrations, searchTerm, statusFilter]);

  const completedCount = migrations.filter(
    (item) => item.status?.toUpperCase() === "COMPLETED"
  ).length;

  const failedCount = migrations.filter(
    (item) => item.status?.toUpperCase() === "FAILED"
  ).length;

  const pendingCount = migrations.filter(
    (item) => item.status?.toUpperCase() === "PENDING"
  ).length;

  const summaryCards = [
    {
      title: "Total Migrations",
      value: migrations.length,
      icon: <History />,
      color: "#64b5f6",
    },
    {
      title: "Completed",
      value: completedCount,
      icon: <CheckCircle />,
      color: "#66bb6a",
    },
    {
      title: "Failed",
      value: failedCount,
      icon: <ErrorIcon />,
      color: "#ef5350",
    },
    {
      title: "Pending",
      value: pendingCount,
      icon: <PendingActions />,
      color: "#ffb74d",
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, color: "#fff" }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Migration History
          </Typography>
          <Typography color="gray" mt={0.5}>
            View and track actual database migration records.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchMigrations}
          disabled={loading}
          sx={{ color: "#90caf9", borderColor: "#90caf9" }}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} mb={5}>
        {summaryCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card sx={panelStyle}>
              <CardContent>
                <Box display="flex" justifyContent="space-between">
                  <Box>
                    <Typography color="gray" variant="body2">
                      {card.title}
                    </Typography>
                    <Typography variant="h4" fontWeight={700} mt={1}>
                      {card.value}
                    </Typography>
                  </Box>

                  <Box sx={{ color: card.color, fontSize: 32 }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={panelStyle}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={600} mb={3}>
            Migration Records
          </Typography>

          <Box
            display="flex"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
            mb={3}
          >
            <TextField
              placeholder="Search migration name or SQL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              sx={{
                width: { xs: "100%", sm: 420 },
                "& .MuiInputBase-root": { color: "#fff" },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.2)",
                },
              }}
              InputProps={{
                startAdornment: (
                  <Search sx={{ mr: 1, color: "gray" }} />
                ),
              }}
            />

            <TextField
              select
              size="small"
              label="Filter Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{
                width: 180,
                "& .MuiInputBase-root": { color: "#fff" },
                "& .MuiInputLabel-root": { color: "gray" },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.2)",
                },
              }}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
              <MenuItem value="RUNNING">Running</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
            </TextField>
          </Box>

          <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mb: 3 }} />

          {loading ? (
            <Box display="flex" justifyContent="center" py={5}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer
              component={Paper}
              sx={{ background: "transparent", boxShadow: "none" }}
            >
              <Table
                sx={{
                  borderCollapse: "separate",
                  borderSpacing: "0 8px",
                }}
              >
                <TableHead>
                  <TableRow>
                    {[
                      "ID",
                      "Migration Name",
                      "Status",
                      "Created At",
                      "Duration",
                      "Action",
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          color: "#90caf9",
                          fontWeight: 700,
                          borderBottom: "1px solid rgba(255,255,255,0.15)",
                          py: 2,
                        }}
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
                      sx={{
                        "& td": {
                          borderBottom: "1px solid rgba(255,255,255,0.08)",
                          py: 2.5,
                        },
                        "&:hover": {
                          backgroundColor: "rgba(255,255,255,0.035)",
                        },
                      }}
                    >
                      <TableCell sx={{ color: "#fff" }}>
                        {migration.id}
                      </TableCell>

                      <TableCell sx={{ color: "#fff" }}>
                        {migration.migrationName || "Untitled Migration"}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={migration.status || "UNKNOWN"}
                          color={getStatusColor(migration.status)}
                          size="small"
                        />
                      </TableCell>

                      <TableCell sx={{ color: "#ccc" }}>
                        {formatDate(migration.createdAt)}
                      </TableCell>

                      <TableCell sx={{ color: "#ccc" }}>
                        {formatDuration(migration.durationMs)}
                      </TableCell>

                      <TableCell>
                        <Button
                          size="small"
                          startIcon={<Visibility />}
                          onClick={() => setSelectedMigration(migration)}
                          sx={{ color: "#90caf9" }}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}

                  {filteredMigrations.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        align="center"
                        sx={{ color: "gray", py: 4 }}
                      >
                        {migrations.length === 0
                          ? "No migration records available yet."
                          : "No migrations match your search."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedMigration)}
        onClose={() => setSelectedMigration(null)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: panelStyle }}
      >
        {selectedMigration && (
          <>
            <DialogTitle
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              Migration Details
              <Button
                onClick={() => setSelectedMigration(null)}
                sx={{ minWidth: 0, color: "#fff" }}
              >
                <Close />
              </Button>
            </DialogTitle>

            <DialogContent dividers>
              <Typography color="gray" variant="body2">
                Migration ID
              </Typography>
              <Typography mb={2}>{selectedMigration.id}</Typography>

              <Typography color="gray" variant="body2">
                Migration Name
              </Typography>
              <Typography mb={2}>
                {selectedMigration.migrationName || "Untitled Migration"}
              </Typography>

              <Typography color="gray" variant="body2">
                Status
              </Typography>
              <Box mb={2} mt={0.5}>
                <Chip
                  label={selectedMigration.status || "UNKNOWN"}
                  color={getStatusColor(selectedMigration.status)}
                />
              </Box>

              <Typography color="gray" variant="body2">
                Created At
              </Typography>
              <Typography mb={2}>
                {formatDate(selectedMigration.createdAt)}
              </Typography>

              <Typography color="gray" variant="body2">
                Started At
              </Typography>
              <Typography mb={2}>
                {formatDate(selectedMigration.startedAt)}
              </Typography>

              <Typography color="gray" variant="body2">
                Completed At
              </Typography>
              <Typography mb={2}>
                {formatDate(selectedMigration.completedAt)}
              </Typography>

              <Typography color="gray" variant="body2">
                Execution Duration
              </Typography>
              <Typography mb={2}>
                {formatDuration(selectedMigration.durationMs)}
              </Typography>

              <Typography color="gray" variant="body2">
                SQL Query
              </Typography>
              <Paper
                sx={{
                  p: 2,
                  mt: 1,
                  mb: 2,
                  background: "#0b1422",
                  color: "#90caf9",
                  overflowX: "auto",
                }}
              >
                <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                  {selectedMigration.sqlQuery || "No SQL query recorded."}
                </pre>
              </Paper>

              {selectedMigration.errorMessage && (
                <>
                  <Typography color="error" variant="body2">
                    Execution Error
                  </Typography>
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {selectedMigration.errorMessage}
                  </Alert>
                </>
              )}
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => setSelectedMigration(null)}
                sx={{ color: "#90caf9" }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
