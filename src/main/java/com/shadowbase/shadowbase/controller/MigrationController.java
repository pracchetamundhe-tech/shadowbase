
package com.shadowbase.shadowbase.controller;

import com.shadowbase.shadowbase.entity.Migration;
import com.shadowbase.shadowbase.service.MigrationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/migrations")
public class MigrationController {

    private final MigrationService migrationService;

    public MigrationController(MigrationService migrationService) {
        this.migrationService = migrationService;
    }

    @PostMapping
    public Migration createMigration(@Valid @RequestBody Migration migration) {
        return migrationService.saveMigration(migration);
    }

    @GetMapping
    public List<Migration> getAllMigrations() {
        return migrationService.getAllMigrations();
    }

    @GetMapping("/{id}")
    public Migration getMigrationById(@PathVariable Long id) {
        return migrationService.getMigrationById(id);
    }

    @PutMapping("/{id}")
    public Migration updateMigration(
            @PathVariable Long id,
            @Valid @RequestBody Migration migration) {

        Migration existingMigration = migrationService.getMigrationById(id);

        existingMigration.setMigrationName(migration.getMigrationName());
        existingMigration.setSqlQuery(migration.getSqlQuery());
        existingMigration.setStatus(migration.getStatus());

        return migrationService.saveMigration(existingMigration);
    }

    @PostMapping("/{id}/execute")
    public Migration executeMigration(@PathVariable Long id) {
        return migrationService.executeMigration(id);
    }

    @DeleteMapping("/{id}")
    public String deleteMigration(@PathVariable Long id) {
        migrationService.getMigrationById(id);
        migrationService.deleteMigration(id);
        return "Migration deleted successfully";
    }

    @GetMapping("/count/{status}")
    public long countMigrationsByStatus(@PathVariable String status) {
        return migrationService.countMigrationsByStatus(status);
    }

    @GetMapping("/statistics")
    public java.util.Map<String, Long> getMigrationStatistics() {
        return migrationService.getMigrationStatistics();
    }

    @GetMapping("/search")
    public List<Migration> searchMigrations(@RequestParam String name) {
        return migrationService.searchMigrationsByName(name);
    }

    @GetMapping("/page")
    public org.springframework.data.domain.Page<Migration> getMigrationsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return migrationService.getMigrationsPaginated(page, size);
    }
}
