
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/$/, "");

export default API_BASE_URL;

// Common API request handler
export const apiRequest = async (endpoint, options = {}) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to the backend. Please check whether the server is running.",
      { cause: error }
    );
  }

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;

    try {
      const errorBody = await response.json();
      errorMessage =
        errorBody.message || errorBody.error || errorMessage;
    } catch {
      // Keep the default error message
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
};

// GET request
export const getRequest = (endpoint) => {
  return apiRequest(endpoint, {
    method: "GET",
  });
};

// POST request
export const postRequest = (endpoint, data) => {
  return apiRequest(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
};

// PUT request
export const putRequest = (endpoint, data) => {
  return apiRequest(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
};

// DELETE request
export const deleteRequest = (endpoint) => {
  return apiRequest(endpoint, {
    method: "DELETE",
  });
};

// ==============================
// PROJECT APIs
// ==============================

export const getProjects = () => {
  return getRequest("/api/projects");
};

export const getProjectById = (id) => {
  return getRequest(`/api/projects/${encodeURIComponent(id)}`);
};

export const createProject = (projectData) => {
  return postRequest("/api/projects", projectData);
};

export const updateProject = (id, projectData) => {
  return putRequest(
    `/api/projects/${encodeURIComponent(id)}`,
    projectData
  );
};

export const deleteProject = (id) => {
  return deleteRequest(`/api/projects/${encodeURIComponent(id)}`);
};

export const searchProjects = (name) => {
  return getRequest(
    `/api/projects/search?name=${encodeURIComponent(name)}`
  );
};

// ==============================
// MIGRATION APIs
// ==============================

// Get all migrations
export const getMigrations = () => {
  return getRequest("/api/migrations");
};

// Get migration by ID
export const getMigrationById = (id) => {
  return getRequest(`/api/migrations/${encodeURIComponent(id)}`);
};

// Create migration
export const createMigration = (migrationName, sqlQuery) => {
  return postRequest("/api/migrations", {
    migrationName,
    sqlQuery,
    status: "PENDING",
  });
};

// Update migration
export const updateMigration = (id, data) => {
  return putRequest(`/api/migrations/${encodeURIComponent(id)}`, data);
};

// Execute an existing migration
export const executeMigration = (id) => {
  return apiRequest(
    `/api/migrations/${encodeURIComponent(id)}/execute`,
    {
      method: "POST",
    }
  );
};

// Delete migration
export const deleteMigration = (id) => {
  return deleteRequest(`/api/migrations/${encodeURIComponent(id)}`);
};

// Get migration statistics
export const getMigrationStatistics = () => {
  return getRequest("/api/migrations/statistics");
};

// Get migration count by status
export const getMigrationCountByStatus = (status) => {
  return getRequest(
    `/api/migrations/count/${encodeURIComponent(status)}`
  );
};

// Search migrations
export const searchMigrations = (name) => {
  return getRequest(
    `/api/migrations/search?name=${encodeURIComponent(name)}`
  );
};

// Get paginated migrations
export const getMigrationsPage = (page = 0, size = 5) => {
  return getRequest(`/api/migrations/page?page=${page}&size=${size}`);
};

// ==============================
// MONITORING APIs
// ==============================

// Get replay logs
export const getReplayLogs = () => {
  return getRequest("/api/replay-logs");
};

// Get migration errors
export const getMigrationErrors = () => {
  return getRequest("/api/migration-errors");
};

// Check backend health
export const checkBackendHealth = () => {
  return getRequest("/api/health");
};

// Get environment status
export const getEnvironmentStatus = () => {
  return getRequest("/api/environments/status");
};
