
package com.shadowbase.shadowbase.controller;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MonitoringController {

    private final JdbcTemplate productionJdbcTemplate;

    public MonitoringController(
            @Qualifier("productionJdbcTemplate") JdbcTemplate productionJdbcTemplate) {
        this.productionJdbcTemplate = productionJdbcTemplate;
    }

    @GetMapping("/replay-logs")
    public List<Map<String, Object>> getReplayLogs() {
        return productionJdbcTemplate.queryForList(
                "SELECT * FROM replay_logs ORDER BY id DESC LIMIT 100");
    }

    @GetMapping("/migration-errors")
    public List<Map<String, Object>> getMigrationErrors() {
        return productionJdbcTemplate.queryForList(
                "SELECT * FROM migration_errors ORDER BY id DESC LIMIT 100");
    }
}
