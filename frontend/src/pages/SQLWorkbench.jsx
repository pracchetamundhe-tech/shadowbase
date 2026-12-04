
import { useState } from "react";

import {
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
} from "@mui/material";

import PlayArrow from "@mui/icons-material/PlayArrow";
import History from "@mui/icons-material/History";
import Terminal from "@mui/icons-material/Terminal";

const panelStyle = {
  background: "linear-gradient(145deg, #111827, #172033)",
  border: "1px solid #263449",
  borderRadius: 3,
  color: "#e2e8f0",
};

const sampleResults = [
  { id: 1, name: "Shital", email: "shital@example.com", status: "ACTIVE" },
  { id: 2, name: "Priya", email: "priya@example.com", status: "ACTIVE" },
  { id: 3, name: "Rahul", email: "rahul@example.com", status: "INACTIVE" },
];

export default function SQLWorkbench() {
  const [query, setQuery] = useState(
    "SELECT id, name, email, status FROM users;"
  );

  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("Ready to execute query");
  const [queryHistory, setQueryHistory] = useState([]);
  const [hasRun, setHasRun] = useState(false);

  const runQuery = () => {
    if (!query.trim()) {
      setMessage("Please enter a SQL query first.");
      setResults([]);
      setHasRun(false);
      return;
    }

    setResults(sampleResults);
    setMessage("Demo query executed successfully. Sample results displayed.");
    setQueryHistory((previous) => [query, ...previous].slice(0, 5));
    setHasRun(true);
  };

  const clearQuery = () => {
    setQuery("");
    setResults([]);
    setMessage("Query editor cleared.");
    setHasRun(false);
  };

  return (
    <Box sx={{ p: 3, color: "#e2e8f0" }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          SQL Workbench
        </Typography>

        <Typography color="#94a3b8" sx={{ mt: 1 }}>
          Write, test and inspect SQL queries in your migration sandbox.
        </Typography>
      </Box>

      <Card sx={panelStyle}>
        <CardContent sx={{ p: 3 }}>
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
              <Typography variant="h6" fontWeight={600}>
                Query Editor
              </Typography>

              <Typography variant="body2" color="#94a3b8">
                MySQL · SQL Console
              </Typography>
            </Box>

            <Chip
              label="DEMO MODE"
              sx={{ background: "#78350f", color: "#fcd34d" }}
            />
          </Box>

          <TextField
            multiline
            minRows={9}
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Write your SQL query here..."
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
              startIcon={<PlayArrow />}
              onClick={runQuery}
              sx={{
                background: "#0d9488",
                "&:hover": { background: "#0f766e" },
              }}
            >
              Run Query
            </Button>

            <Button
              variant="outlined"
              onClick={clearQuery}
              sx={{
                color: "#cbd5e1",
                borderColor: "#475569",
              }}
            >
              ✕ Clear
            </Button>
          </Box>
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

          <Typography
            variant="body2"
            sx={{ color: hasRun ? "#4ade80" : "#94a3b8", mb: 2 }}
          >
            {message}
          </Typography>

          {results.length > 0 ? (
            <Box sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    {["ID", "Name", "Email", "Status"].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          color: "#38bdf8",
                          borderColor: "#334155",
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {results.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell sx={{ color: "#e2e8f0", borderColor: "#334155" }}>
                        {row.id}
                      </TableCell>

                      <TableCell sx={{ color: "#e2e8f0", borderColor: "#334155" }}>
                        {row.name}
                      </TableCell>

                      <TableCell sx={{ color: "#e2e8f0", borderColor: "#334155" }}>
                        {row.email}
                      </TableCell>

                      <TableCell sx={{ borderColor: "#334155" }}>
                        <Chip
                          size="small"
                          label={row.status}
                          color={row.status === "ACTIVE" ? "success" : "default"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <Typography color="#64748b">
              No results yet. Run a query to see sample results.
            </Typography>
          )}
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
              Your executed queries will appear here.
            </Typography>
          ) : (
            queryHistory.map((item, index) => (
              <Box key={`${item}-${index}`}>
                <Typography
                  onClick={() => {
                    setQuery(item);
                    setMessage("Previous query loaded into editor.");
                  }}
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
