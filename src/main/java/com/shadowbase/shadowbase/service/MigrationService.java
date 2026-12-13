
package com.shadowbase.shadowbase.service;

import com.shadowbase.shadowbase.entity.Migration;
import com.shadowbase.shadowbase.repository.MigrationRepository;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MigrationService {

    private final MigrationRepository migrationRepository;
    private final JdbcTemplate shadowJdbcTemplate;

    public MigrationService(
            MigrationRepository migrationRepository,
            @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate) {

        this.migrationRepository = migrationRepository;
        this.shadowJdbcTemplate = shadowJdbcTemplate;
    }

    public Migration saveMigration(Migration migration) {
        return migrationRepository.save(migration);
    }

    public List<Migration> getAllMigrations() {
        return migrationRepository.findAll();
    }

    public Migration getMigrationById(Long id) {
        return migrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Migration not found with id: " + id));
    }

    public void deleteMigration(Long id) {
        if (!migrationRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Migration not found with id: " + id);
        }

        migrationRepository.deleteById(id);
    }

    public long countMigrationsByStatus(String status) {
        return migrationRepository.countByStatus(status);
    }

    public Map<String, Long> getMigrationStatistics() {
        Map<String, Long> statistics = new LinkedHashMap<>();

        statistics.put("PENDING", migrationRepository.countByStatus("PENDING"));
        statistics.put("RUNNING", migrationRepository.countByStatus("RUNNING"));
        statistics.put("COMPLETED", migrationRepository.countByStatus("COMPLETED"));
        statistics.put("FAILED", migrationRepository.countByStatus("FAILED"));

        return statistics;
    }

    public List<Migration> searchMigrationsByName(String name) {
        return migrationRepository.findByMigrationNameContainingIgnoreCase(name);
    }

    public Page<Migration> getMigrationsPaginated(int page, int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be non-negative and size must be between 1 and 100");
        }

        Pageable pageable = PageRequest.of(page, size);
        return migrationRepository.findAll(pageable);
    }

    public Migration executeMigration(Long id) {

        Migration migration = getMigrationById(id);

        if (migration.getSqlQuery() == null ||
                migration.getSqlQuery().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Migration SQL query is empty");
        }

        if ("COMPLETED".equals(migration.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Migration has already been completed");
        }

        if ("RUNNING".equals(migration.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Migration is already running");
        }

        // Clear previous execution details before a retry.
        migration.setErrorMessage(null);
        migration.setDurationMs(null);

        LocalDateTime startedAt = LocalDateTime.now();
        long startNanos = System.nanoTime();

        migration.setStatus("RUNNING");
        migration.setStartedAt(startedAt);
        migration.setCompletedAt(null);

        // Persist RUNNING status before executing SQL.
        migrationRepository.save(migration);

        try {
            // IMPORTANT: SQL executes only against the shadow database.
            shadowJdbcTemplate.execute(migration.getSqlQuery());

            migration.setStatus("COMPLETED");
            migration.setCompletedAt(LocalDateTime.now());
            migration.setDurationMs(
                    (System.nanoTime() - startNanos) / 1_000_000
            );

            return migrationRepository.save(migration);

        } catch (Exception exception) {

            String errorMessage = exception.getMessage();

            if (errorMessage == null || errorMessage.isBlank()) {
                errorMessage = "Unknown database execution error";
            }

            // Keep the stored error within the database column limit.
            if (errorMessage.length() > 2000) {
                errorMessage = errorMessage.substring(0, 2000);
            }

            migration.setStatus("FAILED");
            migration.setCompletedAt(LocalDateTime.now());
            migration.setDurationMs(
                    (System.nanoTime() - startNanos) / 1_000_000
            );
            migration.setErrorMessage(errorMessage);

            migrationRepository.save(migration);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Migration execution failed. Check the migration error details."
            );
        }
    }
}
