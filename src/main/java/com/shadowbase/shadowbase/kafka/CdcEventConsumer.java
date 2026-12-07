
package com.shadowbase.shadowbase.kafka;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class CdcEventConsumer {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final JdbcTemplate shadowJdbcTemplate;
    private final JdbcTemplate productionJdbcTemplate;

    public CdcEventConsumer(
            @Qualifier("shadowJdbcTemplate") JdbcTemplate shadowJdbcTemplate,
            @Qualifier("productionJdbcTemplate") JdbcTemplate productionJdbcTemplate) {

        this.shadowJdbcTemplate = shadowJdbcTemplate;
        this.productionJdbcTemplate = productionJdbcTemplate;
    }

    @KafkaListener(topics = {
            "shadowbase.productiondb.customers",
            "shadowbase.productiondb.orders",
            "shadowbase.productiondb.payments"
    }, groupId = "shadowbase-cdc-replay")
    public void consume(String message) {

        String replayId = UUID.randomUUID().toString();
        String operation = "UNKNOWN";
        String table = "UNKNOWN";

        try {
            JsonNode root = objectMapper.readTree(message);
            JsonNode payload = root.path("payload");

            JsonNode source = payload.path("source");

            String database = source.path("db").asText();
            table = source.path("table").asText();

            if (!"productiondb".equals(database)) {
                throw new IllegalArgumentException(
                        "Unexpected CDC database: " + database);
            }

            if (!table.equals("customers")
                    && !table.equals("orders")
                    && !table.equals("payments")) {
                throw new IllegalArgumentException(
                        "Unsupported CDC table: " + table);
            }

            operation = payload.path("op").asText();

            JsonNode before = payload.path("before");
            JsonNode after = payload.path("after");

            String queryDescription;

            switch (operation) {

                case "c":
                case "r":
                case "u":

                    if (after.isMissingNode() || after.isNull()) {
                        throw new IllegalArgumentException(
                                "Missing data in CDC event for " + table);
                    }

                    replayUpsert(table, after);

                    queryDescription = "CDC " + operation + " replay for " + table;

                    break;

                case "d":

                    if (before.isMissingNode() || before.isNull()) {
                        throw new IllegalArgumentException(
                                "Missing before data in DELETE event");
                    }

                    int id = requiredInt(before, "id");

                    shadowJdbcTemplate.update(
                            "DELETE FROM " + table + " WHERE id = ?",
                            id);

                    queryDescription = "CDC DELETE replay for " + table;

                    break;

                default:
                    throw new IllegalArgumentException(
                            "Unsupported Debezium operation: " + operation);
            }

            productionJdbcTemplate.update(
                    "INSERT INTO replay_logs " +
                            "(replay_id, migration_id, schema_name, query_text, status) " +
                            "VALUES (?, ?, ?, ?, ?)",
                    replayId,
                    "CDC",
                    "productiondb",
                    queryDescription,
                    "SUCCESS");

            System.out.println(
                    "CDC replay successful: " + table +
                            ", operation: " + operation);

        } catch (Exception e) {

            try {
                productionJdbcTemplate.update(
                        "INSERT INTO replay_logs " +
                                "(replay_id, migration_id, schema_name, query_text, status) " +
                                "VALUES (?, ?, ?, ?, ?)",
                        replayId,
                        "CDC",
                        "productiondb",
                        "CDC operation: " + operation + ", table: " + table,
                        "FAILED");

                productionJdbcTemplate.update(
                        "INSERT INTO migration_errors " +
                                "(replay_id, migration_id, query_text, error_message) " +
                                "VALUES (?, ?, ?, ?)",
                        replayId,
                        "CDC",
                        "CDC operation: " + operation + ", table: " + table,
                        e.getMessage());

            } catch (Exception loggingError) {
                System.err.println(
                        "Could not save CDC error logs: " +
                                loggingError.getMessage());
            }

            System.err.println(
                    "CDC replay failed: " + e.getMessage());

            throw new RuntimeException("CDC replay failed", e);
        }
    }

    private void replayUpsert(String table, JsonNode data) {

        int id = requiredInt(data, "id");

        switch (table) {

            case "customers":

                shadowJdbcTemplate.update(
                        "INSERT INTO customers (id, name, email) " +
                                "VALUES (?, ?, ?) AS incoming " +
                                "ON DUPLICATE KEY UPDATE " +
                                "name = incoming.name, " +
                                "email = incoming.email",
                        id,
                        nullableText(data, "name"),
                        nullableText(data, "email"));

                break;

            case "orders":

                shadowJdbcTemplate.update(
                        "INSERT INTO orders (id, customer_id, amount) " +
                                "VALUES (?, ?, ?) AS incoming " +
                                "ON DUPLICATE KEY UPDATE " +
                                "customer_id = incoming.customer_id, " +
                                "amount = incoming.amount",
                        id,
                        nullableInteger(data, "customer_id"),
                        nullableDouble(data, "amount"));

                break;

            case "payments":

                shadowJdbcTemplate.update(
                        "INSERT INTO payments (id, order_id, payment_status) " +
                                "VALUES (?, ?, ?) AS incoming " +
                                "ON DUPLICATE KEY UPDATE " +
                                "order_id = incoming.order_id, " +
                                "payment_status = incoming.payment_status",
                        id,
                        nullableInteger(data, "order_id"),
                        nullableText(data, "payment_status"));

                break;

            default:
                throw new IllegalArgumentException(
                        "Unsupported table: " + table);
        }
    }

    private int requiredInt(JsonNode data, String field) {

        JsonNode value = data.path(field);

        if (value.isMissingNode() || value.isNull()
                || !value.canConvertToInt()) {
            throw new IllegalArgumentException(
                    "Missing or invalid required field: " + field);
        }

        return value.asInt();
    }

    private Integer nullableInteger(JsonNode data, String field) {

        JsonNode value = data.path(field);

        if (value.isMissingNode() || value.isNull()) {
            return null;
        }

        if (!value.canConvertToInt()) {
            throw new IllegalArgumentException(
                    "Invalid integer field: " + field);
        }

        return value.asInt();
    }

    private Double nullableDouble(JsonNode data, String field) {

        JsonNode value = data.path(field);

        if (value.isMissingNode() || value.isNull()) {
            return null;
        }

        if (!value.isNumber()) {
            throw new IllegalArgumentException(
                    "Invalid numeric field: " + field);
        }

        return value.asDouble();
    }

    private String nullableText(JsonNode data, String field) {

        JsonNode value = data.path(field);

        if (value.isMissingNode() || value.isNull()) {
            return null;
        }

        return value.asText();
    }
}
