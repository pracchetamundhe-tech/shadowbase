
package com.shadowbase.shadowbase.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shadowbase.shadowbase.entity.MigrationEvent;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class ReplayRequestConsumer {

        private final ObjectMapper objectMapper = new ObjectMapper();
        private final JdbcTemplate shadowJdbcTemplate;
        private final JdbcTemplate productionJdbcTemplate;

        public ReplayRequestConsumer(
                        @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate,
                        @Qualifier("productionJdbcTemplate") JdbcTemplate productionJdbcTemplate) {

                this.shadowJdbcTemplate = shadowJdbcTemplate;
                this.productionJdbcTemplate = productionJdbcTemplate;
        }

        @KafkaListener(topics = "replay-requests", groupId = "shadowbase-replay")
        public void consumeReplayRequest(String message) {

                MigrationEvent event = null;

                try {
                        event = objectMapper.readValue(message, MigrationEvent.class);

                        String query = event.getQuery();

                        System.out.println("Replay ID: " + event.getReplayId());
                        System.out.println("Migration ID: " + event.getMigrationId());
                        System.out.println("Schema Name: " + event.getSchemaName());
                        System.out.println("Query: " + query);

                        if (query == null ||
                                        !query.trim().toUpperCase().startsWith("INSERT INTO CUSTOMERS")) {
                                throw new IllegalArgumentException(
                                                "Only INSERT queries for customers are allowed");
                        }

                        shadowJdbcTemplate.update(query);

                        productionJdbcTemplate.update(
                                        "INSERT INTO replay_logs " +
                                                        "(replay_id, migration_id, schema_name, query_text, status) " +
                                                        "VALUES (?, ?, ?, ?, ?)",
                                        event.getReplayId(),
                                        event.getMigrationId(),
                                        event.getSchemaName(),
                                        query,
                                        "SUCCESS");

                        System.out.println("Replay SQL executed successfully!");

                } catch (Exception e) {

                        String replayId = event != null ? event.getReplayId() : null;
                        String migrationId = event != null ? event.getMigrationId() : null;
                        String schemaName = event != null ? event.getSchemaName() : null;
                        String query = event != null ? event.getQuery() : null;

                        try {
                                productionJdbcTemplate.update(
                                                "INSERT INTO replay_logs " +
                                                                "(replay_id, migration_id, schema_name, query_text, status) "
                                                                +
                                                                "VALUES (?, ?, ?, ?, ?)",
                                                replayId,
                                                migrationId,
                                                schemaName,
                                                query,
                                                "FAILED");

                                productionJdbcTemplate.update(
                                                "INSERT INTO migration_errors " +
                                                                "(replay_id, migration_id, query_text, error_message) "
                                                                +
                                                                "VALUES (?, ?, ?, ?)",
                                                replayId,
                                                migrationId,
                                                query,
                                                e.getMessage());

                        } catch (Exception loggingError) {
                                System.err.println("Failed to save replay error logs: "
                                                + loggingError.getMessage());
                        }

                        System.err.println("Replay execution failed: " + e.getMessage());
                        throw new RuntimeException("Replay request failed", e);
                }
        }
}
