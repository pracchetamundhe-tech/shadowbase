package com.shadowbase.shadowbase.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;

@Entity
public class Migration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Migration name is required")
    private String migrationName;

    @NotBlank(message = "Status is required")
    @jakarta.validation.constraints.Pattern(regexp = "PENDING|RUNNING|COMPLETED|FAILED", message = "Status must be PENDING, RUNNING, COMPLETED, or FAILED")
    private String status;

    public Migration() {
    }

    public Long getId() {
        return id;
    }

    public String getMigrationName() {
        return migrationName;
    }

    public void setMigrationName(String migrationName) {
        this.migrationName = migrationName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}