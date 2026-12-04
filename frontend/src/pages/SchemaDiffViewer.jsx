
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import {
  CompareArrows,
  Refresh,
} from "@mui/icons-material";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
};

const initialChanges = [
  {
    id: 1,
    table: "users",
    column: "phone_number",
    production: "Not Available",
    shadow: "VARCHAR(15)",
    type: "Added",
  },
  {
    id: 2,
    table: "users",
    column: "email",
    production: "VARCHAR(100)",
    shadow: "VARCHAR(255)",
    type: "Modified",
  },
  {
    id: 3,
    table: "orders",
    column: "legacy_code",
    production: "INT",
    shadow: "Not Available",
    type: "Removed",
  },
  {
    id: 4,
    table: "orders",
    column: "total_amount",
    production: "INT",
    shadow: "DECIMAL(10,2)",
    type: "Modified",
  },
];

function SchemaDiffViewer() {
  const [changes, setChanges] = useState(initialChanges);
  const [filter, setFilter] = useState("All");

  const filteredChanges =
    filter === "All"
      ? changes
      : changes.filter((change) => change.type === filter);

  const counts = {
    Added: changes.filter((item) => item.type === "Added").length,
    Removed: changes.filter((item) => item.type === "Removed").length,
    Modified: changes.filter((item) => item.type === "Modified").length,
  };

  const handleRefresh = () => {
    setChanges([...initialChanges]);
    setFilter("All");
  };

  const getChangeStyle = (type) => {
    if (type === "Added") {
      return {
        color: "#4ade80",
        symbol: "+",
      };
    }

    if (type === "Removed") {
      return {
        color: "#f87171",
        symbol: "−",
      };
    }

    return {
      color: "#fbbf24",
      symbol: "✎",
    };
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      {/* Page Heading */}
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
          <Typography
            variant="h4"
            fontWeight="bold"
            color="white"
          >
            Schema Diff Viewer
          </Typography>

          <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
            Compare Production and Shadow database schemas.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          sx={{
            color: "white",
            borderColor: "#475569",
            textTransform: "none",
            "&:hover": {
              borderColor: "#38bdf8",
              background: "rgba(56,189,248,0.08)",
            },
          }}
        >
          Refresh Comparison
        </Button>
      </Box>

      {/* Database Comparison */}
      <Card sx={{ ...panelStyle, mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              flexWrap: "wrap",
              gap: 2,
              py: 1,
            }}
          >
            <Box>
              <Typography color="#94a3b8" variant="body2">
                SOURCE DATABASE
              </Typography>

              <Typography color="white" fontWeight="bold">
                Production MySQL
              </Typography>
            </Box>

            <CompareArrows
              sx={{ color: "#38bdf8", fontSize: 32 }}
            />

            <Box>
              <Typography color="#94a3b8" variant="body2">
                TARGET DATABASE
              </Typography>

              <Typography color="white" fontWeight="bold">
                Shadow MySQL
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Change Summary Cards */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        {[
          { label: "Added", color: "#4ade80" },
          { label: "Removed", color: "#f87171" },
          { label: "Modified", color: "#fbbf24" },
        ].map((item) => (
          <Card
            key={item.label}
            sx={{ ...panelStyle, flex: "1 1 150px" }}
          >
            <CardContent>
              <Typography color="#94a3b8" variant="body2">
                {item.label} Changes
              </Typography>

              <Typography
                variant="h4"
                fontWeight="bold"
                sx={{ color: item.color, mt: 1 }}
              >
                {counts[item.label]}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Schema Differences Table */}
      <Card sx={panelStyle}>
        <CardContent>
          <Typography
            variant="h6"
            fontWeight="bold"
            color="white"
          >
            Schema Differences
          </Typography>

          <Divider sx={{ borderColor: "#293b55", my: 2 }} />

          {/* Filters */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              mb: 2,
            }}
          >
            {["All", "Added", "Removed", "Modified"].map((item) => (
              <Button
                key={item}
                size="small"
                variant={filter === item ? "contained" : "outlined"}
                onClick={() => setFilter(item)}
                sx={{
                  textTransform: "none",
                  borderColor: "#475569",
                }}
              >
                {item}
              </Button>
            ))}
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {[
                    "Table",
                    "Column",
                    "Production",
                    "Shadow",
                    "Change",
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        color: "#94a3b8",
                        borderColor: "#293b55",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredChanges.map((change) => {
                  const style = getChangeStyle(change.type);

                  return (
                    <TableRow
                      key={change.id}
                      sx={{
                        "&:hover": {
                          background: "rgba(148,163,184,0.05)",
                        },
                      }}
                    >
                      <TableCell
                        sx={{
                          color: "white",
                          borderColor: "#293b55",
                        }}
                      >
                        {change.table}
                      </TableCell>

                      <TableCell
                        sx={{
                          color: "white",
                          borderColor: "#293b55",
                        }}
                      >
                        {change.column}
                      </TableCell>

                      <TableCell
                        sx={{
                          color: "#94a3b8",
                          borderColor: "#293b55",
                        }}
                      >
                        {change.production}
                      </TableCell>

                      <TableCell
                        sx={{
                          color: "#94a3b8",
                          borderColor: "#293b55",
                        }}
                      >
                        {change.shadow}
                      </TableCell>

                      <TableCell sx={{ borderColor: "#293b55" }}>
                        <Chip
                          label={`${style.symbol} ${change.type}`}
                          size="small"
                          sx={{
                            color: style.color,
                            borderColor: style.color,
                            fontWeight: "bold",
                          }}
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}

                {filteredChanges.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      align="center"
                      sx={{
                        color: "#94a3b8",
                        borderColor: "#293b55",
                        py: 4,
                      }}
                    >
                      No schema changes found for this filter.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Typography
            color="#94a3b8"
            variant="caption"
            sx={{ mt: 2, display: "block" }}
          >
            Demo comparison data. Actual schema comparison requires
            backend integration.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default SchemaDiffViewer;
