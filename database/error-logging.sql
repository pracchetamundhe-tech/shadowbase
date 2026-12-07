USE productiondb;

CREATE TABLE migration_errors(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    replay_id VARCHAR(100),
    migration_id VARCHAR(100),
    query_text TEXT,
    error_message TEXT,
    error_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE replay_logs(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    replay_id VARCHAR(100),
    migration_id VARCHAR(100),
    schema_name VARCHAR(100),
    query_text TEXT,
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);