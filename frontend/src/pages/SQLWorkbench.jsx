
import { useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  CircularProgress,
  Stack,
} from "@mui/material";

import PlayArrow from "@mui/icons-material/PlayArrow";
import History from "@mui/icons-material/History";
import Terminal from "@mui/icons-material/Terminal";
import Storage from "@mui/icons-material/Storage";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/$/, "");

const panelStyle = {
  background: "linear-gradient(145deg, #111827, #172033)",
  border: "1px solid #263449",
  borderRadius: 3,
  color: "#e2e8f0",
};

export default function SQLWorkbench() {
  const [query, setQuery] = useState(
    "SELECT * FROM users LIMIT 100;"
  );

  const [results, setResults] = useState([]);
  const [columns, setColumns] = useState([]);
  const [message, setMessage] = useState("Ready to execute query.");
  const [queryHistory, setQueryHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [error, setError] = useState("");
  const [executionTime, setExecutionTime] = useState(null);
  const [affectedRows, setAffectedRows] = useState(null);

  const runQuery = async () => {
    if (!query.trim()) {
      setError("Please enter a SQL query first.");
      setResults([]);
      setColumns([]);
      setHasRun(false);
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);
    setColumns([]);
    setExecutionTime(null);
    setAffectedRows(null);
    setHasRun(false);
    setMessage("Executing query against the shadow database...");

    try {
      const response = await fetch(`${API_BASE_URL}/api/sql/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "SQL execution failed."
        );
      }

      const returnedRows = Array.isArray(data.rows) ? data.rows : [];
      const returnedColumns = Array.isArray(data.columns)
        ? data.columns
        : returnedRows.length > 0
          ? Object.keys(returnedRows[0])
          : [];

      setResults(returnedRows);
      setColumns(returnedColumns);
      setExecutionTime(data.executionTimeMs ?? null);
      setAffectedRows(data.affectedRows ?? null);
      setMessage(
        data.message ||
          (returnedRows.length > 0
            ? `Query executed successfully. ${returnedRows.length} row(s) returned.`
            : "Query executed successfully.")
      );

      setQueryHistory((previous) => [
        query.trim(),
        ...previous.filter((item) => item !== query.trim()),
      ].slice(0, 5));

      setHasRun(true);
    } catch (err) {
      setError(err.message || "Unable to execute SQL query.");
      setMessage("Query execution failed.");
      setResults([]);
      setColumns([]);
      setHasRun(false);
    } finally {
      setLoading(false);
    }
  };

  const clearQuery = () => {
    setQuery("");
    setResults([]);
    setColumns([]);
    setError("");
    setExecutionTime(null);
    setAffectedRows(null);
    setMessage("Query editor cleared.");
    setHasRun(false);
  };

  const loadHistoryQuery = (item) => {
    setQuery(item);
    setError("");
    setMessage("Previous query loaded into editor.");
    setHasRun(false);
    setResults([]);
    setColumns([]);
  };

  return (
    <Box sx={{ p: { xs: 1, md: 3 }, color: "#e2e8f0" }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          SQL Workbench
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 1 }}>
          Write, execute and inspect SQL queries in your migration sandbox.
        </Typography>
      </Box>

      <Card sx={panelStyle}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Query Editor
              </Typography>

              <Typography variant="body2" color="#94a3b8">
                MySQL · Shadow Database SQL Console
              </Typography>
            </Box>

            <Chip
              icon={<Storage />}
              label="SHADOW DATABASE"
              color="success"
              variant="outlined"
            />
          </Stack>

          <TextField
            multiline
            minRows={9}
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Write your SQL query here..."
            disabled={loading}
            sx={{
              "& .MuiOutlinedInput-root": {
                background: "#080f1d",
                color: "#a5f3fc",
                fontFamily: "monospace",
                fontSize: 14,
                alignItems: "flex-start",
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#334155",
              },
            }}
          />

          <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={
                loading ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <PlayArrow />
                )
              }
              onClick={runQuery}
              disabled={loading || !query.trim()}
              sx={{
                background: "#0d9488",
                "&:hover": { background: "#0f766e" },
              }}
            >
              {loading ? "Executing..." : "Run Query"}
            </Button>

            <Button
              variant="outlined"
              onClick={clearQuery}
              disabled={loading}
              sx={{
                color: "#cbd5e1",
                borderColor: "#475569",
              }}
            >
              ✕ Clear
            </Button>
          </Box>

          <Alert severity="info" sx={{ mt: 2 }}>
            Queries are intended for the shadow database only. The backend
            must enforce SQL execution restrictions and prevent production
            database access.
          </Alert>
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mt: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Terminal sx={{ color: "#38bdf8" }} />

            <Typography variant="h6" fontWeight={600}>
              Query Results
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Typography
            variant="body2"
            sx={{
              color: error ? "#f87171" : hasRun ? "#4ade80" : "#94a3b8",
              mb: 2,
            }}
          >
            {message}
          </Typography>

          {hasRun && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {executionTime !== null && (
                <Chip
                  size="small"
                  label={`Execution: ${executionTime} ms`}
                  color="info"
                  variant="outlined"
                />
              )}

              {affectedRows !== null && (
                <Chip
                  size="small"
                  label={`Affected rows: ${affectedRows}`}
                  color="success"
                  variant="outlined"
                />
              )}

              <Chip
                size="small"
                label={`Returned rows: ${results.length}`}
                variant="outlined"
              />
            </Stack>
          )}

          {columns.length > 0 ? (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell
                        key={column}
                        sx={{
                          color: "#38bdf8",
                          borderColor: "#334155",
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {column}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {results.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {columns.map((column) => (
                        <TableCell
                          key={column}
                          sx={{
                            color: "#e2e8f0",
                            borderColor: "#334155",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row[column] === null
                            ? "NULL"
                            : typeof row[column] === "object"
                              ? JSON.stringify(row[column])
                              : String(row[column] ?? "")}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          ) : hasRun ? (
            <Alert severity="success">
              Query completed successfully. No result rows were returned.
            </Alert>
          ) : !error ? (
            <Typography color="#64748b">
              No results yet. Run a query to retrieve actual database results.
            </Typography>
          ) : null}
        </CardContent>
      </Card>

      <Card sx={{ ...panelStyle, mt: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <History sx={{ color: "#a78bfa" }} />

            <Typography variant="h6" fontWeight={600}>
              Recent Queries
            </Typography>
          </Box>

          {queryHistory.length === 0 ? (
            <Typography color="#64748b">
              Your successfully executed queries will appear here.
            </Typography>
          ) : (
            queryHistory.map((item, index) => (
              <Box key={`${item}-${index}`}>
                <Typography
                  onClick={() => loadHistoryQuery(item)}
                  sx={{
                    fontFamily: "monospace",
                    fontSize: 13,
                    color: "#c4b5fd",
                    py: 1,
                    cursor: "pointer",
                    overflowWrap: "anywhere",
                    "&:hover": { color: "#fff" },
                  }}
                >
                  {item}
                </Typography>

                {index !== queryHistory.length - 1 && (
                  <Divider sx={{ borderColor: "#334155" }} />
                )}
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
