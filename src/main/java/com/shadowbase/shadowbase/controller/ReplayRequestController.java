
package com.shadowbase.shadowbase.controller;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shadowbase.shadowbase.entity.MigrationEvent;
import com.shadowbase.shadowbase.kafka.ReplayRequestProducer;

@RestController
@RequestMapping("/api/replay")
public class ReplayRequestController {

    private final ReplayRequestProducer replayRequestProducer;

    public ReplayRequestController(
            ReplayRequestProducer replayRequestProducer) {
        this.replayRequestProducer = replayRequestProducer;
    }

    @PostMapping("/request")
    public ResponseEntity<String> sendReplayRequest(
            @RequestBody List<MigrationEvent> requests) {

        if (requests == null || requests.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("Replay request list cannot be empty");
        }

        Set<String> replayIds = new HashSet<>();

        for (MigrationEvent request : requests) {

            if (request == null ||
                isBlank(request.getReplayId()) ||
                isBlank(request.getMigrationId()) ||
                isBlank(request.getSchemaName()) ||
                isBlank(request.getQuery())) {

                return ResponseEntity.badRequest()
                        .body("All replay request fields are required");
            }

            if (!replayIds.add(request.getReplayId())) {
                return ResponseEntity.badRequest()
                        .body("Duplicate replay ID: " + request.getReplayId());
            }
        }

        for (MigrationEvent request : requests) {
            replayRequestProducer.sendReplayRequest(request);
        }

        return ResponseEntity.ok(
                requests.size() + " replay requests submitted to Kafka"
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
