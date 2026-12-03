package com.shadowbase.shadowbase.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shadowbase.shadowbase.entity.MigrationEvent;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class MigrationEventConsumer {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "schema-migration-events", groupId = "shadowbase-migration")
    public void consumeMigrationEvent(String message) {
        try {
            MigrationEvent event = objectMapper.readValue(message, MigrationEvent.class);

            System.out.println("Migration ID: " + event.getMigrationId());
            System.out.println("Schema Name: " + event.getSchemaName());
            System.out.println("Old Version: " + event.getOldVersion());
            System.out.println("New Version: " + event.getNewVersion());
            System.out.println("Status: " + event.getStatus());

        } catch (Exception e) {
            System.err.println("Failed to parse migration event: " + e.getMessage());
        }
    }
}