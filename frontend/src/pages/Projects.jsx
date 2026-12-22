
import { useCallback, useEffect, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  TextField,
  Grid,
} from "@mui/material";

import {
  FolderOpen,
  Add,
  Storage,
} from "@mui/icons-material";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

const panelStyle = {
  background: "linear-gradient(145deg, #19263a, #111c2e)",
  color: "white",
  border: "1px solid #293b55",
  borderRadius: 3,
};

function Projects() {
  const [projects, setProjects] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/projects`);

      if (!response.ok) {
        throw new Error("Failed to fetch projects.");
      }

      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const addProject = async () => {
    if (!projectName.trim()) {
      setError("Project name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const newProject = {
        name: projectName.trim(),
        description: description.trim() || "No description added.",
        database: "MySQL",
        status: "In Development",
      };

      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProject),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to create project.");
      }

      const createdProject = await response.json();

      setProjects((previous) => [...previous, createdProject]);

      setProjectName("");
      setDescription("");
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Unable to create project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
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
          <Typography variant="h4" fontWeight="bold" color="white">
            Projects
          </Typography>
          <Typography color="#94a3b8" sx={{ mt: 0.5 }}>
            Manage your database migration projects.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setShowForm(!showForm)}
          sx={{ textTransform: "none" }}
        >
          New Project
        </Button>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      {showForm && (
        <Card sx={{ ...panelStyle, mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
              Create New Project
            </Typography>

            <TextField
              fullWidth
              size="small"
              label="Project Name"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              sx={{ mb: 2, input: { color: "white" } }}
            />

            <TextField
              fullWidth
              size="small"
              label="Project Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              sx={{
                mb: 2,
                input: { color: "white" },
              }}
            />

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="contained"
                onClick={addProject}
                disabled={saving}
              >
                {saving ? "Creating..." : "Create Project"}
              </Button>

              <Button
                onClick={() => setShowForm(false)}
                sx={{ color: "#94a3b8" }}
                disabled={saving}
              >
                Cancel
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Typography color="#94a3b8">
          Loading projects...
        </Typography>
      ) : (
        <>
          <Grid container spacing={2}>
            {projects.map((project) => (
              <Grid item xs={12} md={6} lg={4} key={project.id}>
                <Card sx={{ ...panelStyle, height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mb: 2,
                      }}
                    >
                      <FolderOpen sx={{ color: "#38bdf8", fontSize: 30 }} />
                      <Typography variant="h6" fontWeight="bold">
                        {project.name}
                      </Typography>
                    </Box>

                    <Typography color="#94a3b8" sx={{ minHeight: 48, mb: 2 }}>
                      {project.description}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <Storage sx={{ color: "#38bdf8" }} />
                      <Typography color="white" variant="body2">
                        {project.database}
                      </Typography>
                    </Box>

                    <Chip
                      label={project.status}
                      color="info"
                      size="small"
                      variant="outlined"
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {projects.length === 0 && (
            <Typography color="#94a3b8">
              No projects available. Create your first project.
            </Typography>
          )}
        </>
      )}
    </Box>
  );
}

export default Projects;
