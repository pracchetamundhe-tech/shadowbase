WebSocket Integration Support

Purpose

Provide real-time updates for replay execution, migration status, and error notifications without refreshing the dashboard.

Database Mapping

replay_logs

- replay_id
- migration_id
- schema_name
- query_text
- status
- created_at

migration_errors

- replay_id
- migration_id
- query_text
- error_message
- error_time

Suggested Events

Replay Success

{
  "type": "REPLAY_SUCCESS",
  "replayId": "R001",
  "migrationId": "M001",
  "status": "SUCCESS"
}

Replay Failure

{
  "type": "REPLAY_FAILURE",
  "replayId": "R002",
  "migrationId": "M001",
  "status": "FAILED",
  "errorMessage": "Unknown column name"
}

Migration Status

{
  "type": "MIGRATION_STATUS",
  "migrationId": "M001",
  "status": "RUNNING"
}

Verification Logic

Replay Success Event:
- Entry should exist in replay_logs.