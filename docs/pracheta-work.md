Pracheta's Contribution - ShadowBase

Week 1 - Database Setup

- Installed Docker Desktop and configured the environment.
- Pulled MySQL Docker image and created the production MySQL container.
- Created productiondb database.
- Created customers table.
- Created orders table.
- Created payments table.
- Inserted sample data for testing.

Week 2 - Shadow Database & Cloning

- Created shadowdb database.
- Cloned customers table and data.
- Cloned orders table and data.
- Cloned payments table and data.
- Implemented database cloning workflow.
- Created clone-db.sql script.

Week 3 - Error Logging

- Created migration_errors table.
- Created replay_logs table.
- Inserted and tested sample error records.
- Verified error logging and retrieval queries.
- Updated logging schema for Replay Engine integration.
- Added replay_id and migration_id fields.

Week 4 - Analytics & Integration

- Created success vs failure analytics query.
- Created error statistics query.
- Created total error count query.
- Created analytics-queries.sql.
- Coordinated with Backend Team (Member 1).
- Updated schema based on Replay Engine requirements.
- Added schema_name field to replay_logs.
- Verified compatibility with Replay Engine event structure.
- Verified compatibility with Kafka replay message structure.

Files Added

- database/clone-db.sql
- database/error-logging.sql
- database/analytics-queries.sql
- docs/pracheta-work.md

Database Tables Created

productiondb:
- customers
- orders
- payments
- migration_errors
- replay_logs

shadowdb:
- customers
- orders
- payments

Integration Support

- Shared database schemas with backend team.
- Shared cloning and logging scripts.
- Updated schemas as requested during integration.
- Confirmed compatibility with Replay Engine.
- Confirmed compatibility with Kafka replay messages.
- Committed and pushed all changes to GitHub.

Status

Completed Responsibilities:

✅ Database Setup
✅ Shadow Database Setup
✅ Database Cloning
✅ Error Logging
✅ Analytics Queries
✅ Backend Integration Support
✅ Kafka Integration Support
✅ GitHub Documentation