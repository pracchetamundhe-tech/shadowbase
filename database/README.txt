Database Setup Order

1. Run production-db-setup.sql
   - Creates productiondb
   - Creates customers, orders, payments tables
   - Inserts sample data

2. Run error-logging.sql
   - Creates migration_errors
   - Creates replay_logs

3. Run clone-db.sql
   - Creates shadowdb
   - Copies customers, orders, payments

4. analytics-queries.sql
   - Contains dashboard and reporting queries

Final Structure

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