package com.shadowbase.shadowbase.service;

import com.shadowbase.shadowbase.entity.Migration;
import com.shadowbase.shadowbase.repository.MigrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class MigrationService {

    private final MigrationRepository migrationRepository;

    public MigrationService(MigrationRepository migrationRepository) {
        this.migrationRepository = migrationRepository;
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
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "Migration not found with id: " + id));
    }

    public void deleteMigration(Long id) {
        migrationRepository.deleteById(id);
    }

    public long countMigrationsByStatus(String status) {
        return migrationRepository.countByStatus(status);
    }

    public java.util.Map<String, Long> getMigrationStatistics() {
        java.util.Map<String, Long> statistics = new java.util.LinkedHashMap<>();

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
}