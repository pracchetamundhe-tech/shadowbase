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

Note

These scripts are intended for a fresh setup.

If productiondb or shadowdb already exist:

DROP DATABASE IF EXISTS shadowdb;
DROP DATABASE IF EXISTS productiondb;

Then run the scripts again in the following order:

1. production-db-setup.sql
2. error-logging.sql
3. clone-db.sql
4. analytics-queries.sql

The clone-db.sql script has been tested and verified on a fresh database setup.
