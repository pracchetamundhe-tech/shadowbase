
package com.shadowbase.shadowbase.controller;

import com.shadowbase.shadowbase.entity.Migration;
import com.shadowbase.shadowbase.service.MigrationService;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/migrations")
public class MigrationController {

    private final MigrationService migrationService;
    private final JdbcTemplate productionJdbcTemplate;
    private final JdbcTemplate shadowJdbcTemplate;

    public MigrationController(
            MigrationService migrationService,
            @Qualifier("productionJdbcTemplate") JdbcTemplate productionJdbcTemplate,
            @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate) {

        this.migrationService = migrationService;
        this.productionJdbcTemplate = productionJdbcTemplate;
        this.shadowJdbcTemplate = shadowJdbcTemplate;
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

    // SQL SAFETY CHECK
    @PostMapping("/{id}/safety-check")
    public Map<String, Object> checkMigrationSafety(@PathVariable Long id) {

        Migration migration = migrationService.getMigrationById(id);
        String sql = migration.getSqlQuery();

        List<Map<String, String>> checks = new ArrayList<>();

        boolean destructive = Pattern.compile(
                "\\b(DROP\\s+(TABLE|COLUMN|DATABASE)|TRUNCATE\\s+TABLE)\\b",
                Pattern.CASE_INSENSITIVE
        ).matcher(sql).find();

        addCheck(
                checks,
                "Destructive SQL Operations",
                destructive ? "FAILED" : "PASSED",
                destructive
                        ? "Destructive SQL detected. Review carefully before execution."
                        : "No DROP TABLE, DROP COLUMN, DROP DATABASE or TRUNCATE TABLE detected."
        );

        boolean unsafeDelete = Pattern.compile(
                "\\bDELETE\\s+FROM\\b[^;]*?(;|$)",
                Pattern.CASE_INSENSITIVE | Pattern.DOTALL
        ).matcher(sql).results().anyMatch(match ->
                !Pattern.compile("\\bWHERE\\b", Pattern.CASE_INSENSITIVE)
                        .matcher(match.group()).find()
        );

        boolean unsafeUpdate = Pattern.compile(
                "\\bUPDATE\\b[^;]*?\\bSET\\b[^;]*?(;|$)",
                Pattern.CASE_INSENSITIVE | Pattern.DOTALL
        ).matcher(sql).results().anyMatch(match ->
                !Pattern.compile("\\bWHERE\\b", Pattern.CASE_INSENSITIVE)
                        .matcher(match.group()).find()
        );

        boolean dataLoss = unsafeDelete || unsafeUpdate
                || Pattern.compile("\\b(TRUNCATE|DROP)\\b",
                        Pattern.CASE_INSENSITIVE).matcher(sql).find();

        addCheck(
                checks,
                "Data Loss Assessment",
                dataLoss ? "WARNING" : "PASSED",
                dataLoss
                        ? "Potential data loss detected. Review DELETE, UPDATE or destructive statements."
                        : "No obvious unrestricted data modification detected."
        );

        boolean constraintChange = Pattern.compile(
                "\\b(ADD|DROP|MODIFY|CHANGE)\\s+(CONSTRAINT|FOREIGN\\s+KEY|PRIMARY\\s+KEY|UNIQUE)\\b",
                Pattern.CASE_INSENSITIVE
        ).matcher(sql).find();

        addCheck(
                checks,
                "Constraint Validation",
                constraintChange ? "WARNING" : "PASSED",
                constraintChange
                        ? "Constraint changes detected. Existing data may violate the new rules."
                        : "No obvious constraint changes detected."
        );

        // REAL PRODUCTION VS SHADOW SCHEMA COMPARISON
        List<String> schemaDifferences = compareSchemas();

        String schemaStatus = schemaDifferences.isEmpty()
                ? "PASSED"
                : "WARNING";

        String schemaMessage = schemaDifferences.isEmpty()
                ? "Production and shadow database schemas match."
                : schemaDifferences.size()
                        + " schema difference(s) found. Review the comparison details.";

        addCheck(
                checks,
                "Schema Compatibility",
                schemaStatus,
                schemaMessage
        );

        String overallStatus = checks.stream().anyMatch(
                check -> "FAILED".equals(check.get("status"))
        ) ? "FAILED" : checks.stream().anyMatch(
                check -> "WARNING".equals(check.get("status"))
        ) ? "WARNING" : "PASSED";

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("migrationId", migration.getId());
        response.put("migrationName", migration.getMigrationName());
        response.put("overallStatus", overallStatus);
        response.put("checks", checks);
        response.put("schemaDifferences", schemaDifferences);
        response.put("checkedAt", LocalDateTime.now());

        return response;
    }

    private List<String> compareSchemas() {

        String query = """
                SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE,
                       IS_NULLABLE, COLUMN_KEY, EXTRA
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                ORDER BY TABLE_NAME, ORDINAL_POSITION
                """;

        List<Map<String, Object>> productionColumns =
                productionJdbcTemplate.queryForList(query);

        List<Map<String, Object>> shadowColumns =
                shadowJdbcTemplate.queryForList(query);

        Map<String, Map<String, String>> productionSchema =
                buildSchemaMap(productionColumns);

        Map<String, Map<String, String>> shadowSchema =
                buildSchemaMap(shadowColumns);

        Set<String> productionTables = getTableNames(productionSchema);
        Set<String> shadowTables = getTableNames(shadowSchema);

        List<String> differences = new ArrayList<>();

        for (String table : productionTables) {
            if (!shadowTables.contains(table)) {
                differences.add(
                        "Table '" + table + "' exists in production but is missing in shadow."
                );
            }
        }

        for (String table : shadowTables) {
            if (!productionTables.contains(table)) {
                differences.add(
                        "Table '" + table + "' exists in shadow but not in production."
                );
            }
        }

        // Compare columns only for tables existing in both databases.
        for (String table : productionTables) {

            if (!shadowTables.contains(table)) {
                continue;
            }

            Map<String, String> productionTable =
                    productionSchema.get(table);

            Map<String, String> shadowTable =
                    shadowSchema.get(table);

            for (String column : productionTable.keySet()) {

                if (!shadowTable.containsKey(column)) {
                    differences.add(
                            "Column '" + table + "." + column
                                    + "' exists in production but is missing in shadow."
                    );
                    continue;
                }

                String productionDefinition = productionTable.get(column);
                String shadowDefinition = shadowTable.get(column);

                if (!productionDefinition.equals(shadowDefinition)) {
                    differences.add(
                            "Column '" + table + "." + column
                                    + "' differs. Production: "
                                    + productionDefinition
                                    + "; Shadow: " + shadowDefinition
                    );
                }
            }

            for (String column : shadowTable.keySet()) {
                if (!productionTable.containsKey(column)) {
                    differences.add(
                            "Column '" + table + "." + column
                                    + "' exists in shadow but not in production."
                    );
                }
            }
        }

        return differences;
    }

    private Map<String, Map<String, String>> buildSchemaMap(
            List<Map<String, Object>> columns) {

        Map<String, Map<String, String>> schema = new LinkedHashMap<>();

        for (Map<String, Object> row : columns) {

            String table = String.valueOf(row.get("TABLE_NAME"));
            String column = String.valueOf(row.get("COLUMN_NAME"));

            String definition =
                    row.get("COLUMN_TYPE") + " | Nullable: "
                    + row.get("IS_NULLABLE") + " | Key: "
                    + row.get("COLUMN_KEY") + " | Extra: "
                    + row.get("EXTRA");

            schema.computeIfAbsent(
                    table,
                    key -> new LinkedHashMap<>()
            ).put(column, definition);
        }

        return schema;
    }

    private Set<String> getTableNames(
            Map<String, Map<String, String>> schema) {

        return new LinkedHashSet<>(schema.keySet());
    }

    private void addCheck(
            List<Map<String, String>> checks,
            String name,
            String status,
            String message) {

        Map<String, String> check = new LinkedHashMap<>();
        check.put("name", name);
        check.put("status", status);
        check.put("message", message);

        checks.add(check);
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
    public Map<String, Long> getMigrationStatistics() {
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
