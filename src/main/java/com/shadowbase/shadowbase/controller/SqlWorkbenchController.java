
package com.shadowbase.shadowbase.controller;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.sql.SQLException;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sql")
public class SqlWorkbenchController {

    private static final int MAX_ROWS = 1000;
    private static final int QUERY_TIMEOUT_SECONDS = 30;

    private final JdbcTemplate shadowJdbcTemplate;

    public SqlWorkbenchController(
            @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate) {
        this.shadowJdbcTemplate = shadowJdbcTemplate;
    }

    @PostMapping("/execute")
    public ResponseEntity<Map<String, Object>> executeQuery(
            @RequestBody Map<String, String> request) {

        String sql = request.get("query");

        if (sql == null || sql.trim().isEmpty()) {
            return errorResponse(HttpStatus.BAD_REQUEST,
                    "SQL query cannot be empty.");
        }

        sql = sql.trim();

        String validationError = validateQuery(sql);

        if (validationError != null) {
            return errorResponse(HttpStatus.BAD_REQUEST, validationError);
        }

        final String finalSql = sql;

        long startTime = System.nanoTime();

        try {
            Map<String, Object> result = shadowJdbcTemplate.execute(
                    (ConnectionCallback<Map<String, Object>>) connection ->
                            executeStatement(connection, finalSql)
            );

            long executionTime = (System.nanoTime() - startTime) / 1_000_000;

            result.put("executionTimeMs", executionTime);
            result.put("message", "Query executed successfully.");

            return ResponseEntity.ok(result);

        } catch (Exception exception) {
            Map<String, Object> response = new LinkedHashMap<>();

            response.put("error", "SQL execution failed.");
            response.put("message", getSafeErrorMessage(exception));

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(response);
        }
    }

    private Map<String, Object> executeStatement(
        Connection connection, String sql) throws SQLException {

        Map<String, Object> response = new LinkedHashMap<>();

        try (Statement statement = connection.createStatement()) {

            statement.setMaxRows(MAX_ROWS);
            statement.setQueryTimeout(QUERY_TIMEOUT_SECONDS);

            boolean hasResultSet = statement.execute(sql);

            if (hasResultSet) {
                try (ResultSet resultSet = statement.getResultSet()) {

                    ResultSetMetaData metadata = resultSet.getMetaData();
                    int columnCount = metadata.getColumnCount();

                    List<String> columns = new ArrayList<>();

                    for (int i = 1; i <= columnCount; i++) {
                        columns.add(metadata.getColumnLabel(i));
                    }

                    List<Map<String, Object>> rows = new ArrayList<>();

                    while (resultSet.next()) {
                        Map<String, Object> row = new LinkedHashMap<>();

                        for (int i = 1; i <= columnCount; i++) {
                            row.put(
                                    metadata.getColumnLabel(i),
                                    resultSet.getObject(i)
                            );
                        }

                        rows.add(row);
                    }

                    response.put("columns", columns);
                    response.put("rows", rows);
                    response.put("affectedRows", 0);
                }

            } else {
                response.put("columns", List.of());
                response.put("rows", List.of());
                response.put("affectedRows", statement.getUpdateCount());
            }
        }

        return response;
    }

    private String validateQuery(String sql) {

        String normalized = sql.trim().toUpperCase();

        // Allow only one SQL statement.
        String withoutTrailingSemicolon = normalized.replaceFirst(";\\s*$", "");

        if (withoutTrailingSemicolon.contains(";")) {
            return "Multiple SQL statements are not allowed.";
        }

        // Prevent switching away from the configured shadow database.
        if (normalized.matches("(?s)^\\s*USE\\s+.*")) {
            return "Changing the database is not allowed.";
        }

        // Prevent database-level and server-level operations.
        String[] blockedPatterns = {
                "(?s)^\\s*DROP\\s+DATABASE\\b.*",
                "(?s)^\\s*CREATE\\s+DATABASE\\b.*",
                "(?s)^\\s*ALTER\\s+DATABASE\\b.*",
                "(?s)^\\s*GRANT\\b.*",
                "(?s)^\\s*REVOKE\\b.*",
                "(?s)^\\s*SHUTDOWN\\b.*",
                "(?s)^\\s*LOAD\\s+DATA\\b.*",
                "(?s)^\\s*INSTALL\\s+PLUGIN\\b.*",
                "(?s)^\\s*UNINSTALL\\s+PLUGIN\\b.*",
                "(?s)^\\s*CREATE\\s+USER\\b.*",
                "(?s)^\\s*ALTER\\s+USER\\b.*",
                "(?s)^\\s*DROP\\s+USER\\b.*"
        };

        for (String pattern : blockedPatterns) {
            if (normalized.matches(pattern)) {
                return "This SQL operation is not permitted in the Workbench.";
            }
        }

        // Prevent common file access and server-side execution functions.
        if (normalized.contains("INTO OUTFILE")
                || normalized.contains("INTO DUMPFILE")
                || normalized.contains("LOAD_FILE(")
                || normalized.contains("SLEEP(")
                || normalized.contains("BENCHMARK(")) {
            return "File access and server-intensive SQL functions are not allowed.";
        }

        return null;
    }

    private String getSafeErrorMessage(Exception exception) {

        Throwable cause = exception;

        while (cause.getCause() != null) {
            cause = cause.getCause();
        }

        String message = cause.getMessage();

        if (message == null || message.isBlank()) {
            return "Check your SQL syntax and database connection.";
        }

        return message.length() > 1000
                ? message.substring(0, 1000)
                : message;
    }

    private ResponseEntity<Map<String, Object>> errorResponse(
            HttpStatus status, String message) {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("error", message);
        response.put("message", message);

        return ResponseEntity.status(status).body(response);
    }
}
