
package com.shadowbase.shadowbase.service;

import com.shadowbase.shadowbase.entity.Migration;
import com.shadowbase.shadowbase.repository.MigrationRepository;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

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

    public org.springframework.data.domain.Page<Migration> getMigrationsPaginated(
            int page, int size) {

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);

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

        migration.setStatus("RUNNING");
        migrationRepository.save(migration);

        try {
            shadowJdbcTemplate.execute(migration.getSqlQuery());

            migration.setStatus("COMPLETED");
            return migrationRepository.save(migration);

        } catch (Exception exception) {

            migration.setStatus("FAILED");
            migrationRepository.save(migration);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Migration execution failed");
        }
    }
}
