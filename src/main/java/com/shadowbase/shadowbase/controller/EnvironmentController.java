
package com.shadowbase.shadowbase.controller;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/environments")
public class EnvironmentController {

    private final JdbcTemplate shadowJdbcTemplate;
    private final JdbcTemplate productionJdbcTemplate;

    public EnvironmentController(
            @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate,
            @Qualifier("productionJdbcTemplate") JdbcTemplate productionJdbcTemplate) {

        this.shadowJdbcTemplate = shadowJdbcTemplate;
        this.productionJdbcTemplate = productionJdbcTemplate;
    }

    @GetMapping("/status")
    public Map<String, Object> getEnvironmentStatus() {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("backend", Map.of(
                "name", "Spring Boot",
                "status", "UP"
        ));

        response.put("productionDatabase",
                checkDatabase(productionJdbcTemplate, "productiondb"));

        response.put("shadowDatabase",
                checkDatabase(shadowJdbcTemplate, "shadowdb"));

        response.put("docker", checkDocker());

        return response;
    }

    private Map<String, String> checkDatabase(
            JdbcTemplate jdbcTemplate, String databaseName) {

        Map<String, String> result = new LinkedHashMap<>();
        result.put("database", databaseName);

        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            result.put("status", "CONNECTED");
        } catch (Exception exception) {
            result.put("status", "DISCONNECTED");
        }

        return result;
    }

    private Map<String, String> checkDocker() {

        Map<String, String> result = new LinkedHashMap<>();
        result.put("name", "Docker Engine");

        try {
            Process process = new ProcessBuilder(
                    "docker",
                    "info",
                    "--format",
                    "{{.ServerVersion}}"
            )
                    .redirectErrorStream(true)
                    .start();

            boolean completed = process.waitFor(5, TimeUnit.SECONDS);

            if (!completed) {
                process.destroyForcibly();
                result.put("status", "DISCONNECTED");
                result.put("message", "Docker check timed out");
                return result;
            }

            String version = new String(
                    process.getInputStream().readAllBytes()
            ).trim();

            if (process.exitValue() == 0 && !version.isEmpty()) {
                result.put("status", "CONNECTED");
                result.put("version", version);
            } else {
                result.put("status", "DISCONNECTED");
                result.put("message", "Docker Engine is unavailable");
            }

        } catch (IOException | InterruptedException exception) {

            result.put("status", "DISCONNECTED");
            result.put("message", exception.getMessage());

            if (exception instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
        }

        return result;
    }
}
