package com.shadowbase.shadowbase.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Column;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Entity
public class Migration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Migration name is required")
    private String migrationName;

    @NotBlank(message = "SQL query is required")
    @Column(columnDefinition = "TEXT")
    private String sqlQuery;

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "PENDING|RUNNING|COMPLETED|FAILED", message = "Status must be PENDING, RUNNING, COMPLETED, or FAILED")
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

    public String getSqlQuery() {
        return sqlQuery;
    }

    public void setSqlQuery(String sqlQuery) {
        this.sqlQuery = sqlQuery;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}