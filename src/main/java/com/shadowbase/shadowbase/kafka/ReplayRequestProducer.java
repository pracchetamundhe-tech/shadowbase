
package com.shadowbase.shadowbase.kafka;

import com.shadowbase.shadowbase.entity.MigrationEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class ReplayRequestProducer {

    private static final String TOPIC = "replay-requests";

    private final KafkaTemplate<String, MigrationEvent> kafkaTemplate;

    public ReplayRequestProducer(
            KafkaTemplate<String, MigrationEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendReplayRequest(MigrationEvent request) {

        kafkaTemplate.send(
                TOPIC,
                request.getReplayId(),
                request
        ).whenComplete((result, exception) -> {

            if (exception == null) {
                System.out.println(
                    "Replay request sent successfully: "
                    + request.getReplayId()
                );
            } else {
                System.err.println(
                    "Failed to send replay request: "
                    + exception.getMessage()
                );
            }
        });
    }
}
