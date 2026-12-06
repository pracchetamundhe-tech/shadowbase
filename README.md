ShadowBase

ShadowBase is a shadow database testing platform that helps validate database schema changes in an isolated environment before deploying them to production.

Project Modules

- Spring Boot Backend
- MySQL Database
- Shadow Database Cloning
- Replay Logging
- Error Tracking
- Analytics and Monitoring
- Kafka Integration
- WebSocket Integration Support
- Frontend Dashboard

Database Structure

productiondb

- customers
- orders
- payments
- migration_errors
- replay_logs

shadowdb

- customers
- orders
- payments

Database Scripts

- production-db-setup.sql
- clone-db.sql
- error-logging.sql
- analytics-queries.sql

Features Implemented

- Production Database Setup
- Shadow Database Creation
- Database Cloning
- Error Logging
- Replay Logging
- Analytics Queries
- Backend Integration Support
- Kafka Integration Support
- WebSocket Integration Support
- Integration Testing Documentation

Project Status

Completed:
- Database Setup
- Shadow Database Setup
- Database Cloning
- Error Logging
- Analytics Queries
- Integration Support

Current Stage:
- Module Integration
- Replay Engine Testing
- End-to-End Testing

Repository Structure

database/
- production-db-setup.sql
- clone-db.sql
- error-logging.sql
- analytics-queries.sql

docs/
- pracheta-work.md
- integration-test-report.md
- websocket-integration.md