# ShadowBase – Zero-Downtime Schema Migration Sandbox

### Work Completed

**Week 1 – Kafka Setup**
- Set up and configured Apache Kafka locally using KRaft mode.
- Started and tested the Kafka broker.
- Created and verified the required Kafka topics.

**Week 2 – Kafka Producer and Consumer**
- Integrated Kafka with the Spring Boot application.
- Implemented a Kafka producer to publish schema migration events.
- Configured a Kafka consumer to receive migration events.
- Tested message publishing and consumption.

**Week 3 – Traffic Generator and Replay Validation**
- Developed a traffic generator to generate multiple migration events.
- Connected the traffic pipeline with Kafka.
- Implemented replay request publishing.
- Created and tested the replay request API.
- Added validation for required replay request fields.
- Tested migration events and replay requests using Postman.
### Week 4 – Shared Aiven Kafka Integration

- Connected the ShadowBase Spring Boot application to the shared Aiven Kafka service provided by Shreya.
- Configured Kafka broker connection using SASL_SSL security and SCRAM-SHA-256 authentication.
- Configured the SSL CA certificate (`ca.pem`) for secure communication.
- Used environment variables to manage Kafka credentials securely.
- Connected to the shared Kafka topics:
  - `schema-migration-events`
  - `replay-requests`
- Tested the API by sending migration event JSON through Postman and received a successful HTTP 200 OK response.
- Configured the SSL CA certificate (ca.pem) and environment variables for secure credentials.
- Integrated with the shared Kafka topics:
-  schema-migration-events
-  replay-requests
- Updated the ReplayRequest model to include the SQL query field.
- Updated the ReplayRequestController to validate replay IDs, migration IDs, schema names, and SQL queries.
- Updated the replay request payload to support the Replay Engine's proposed JSON structure.
- Tested the replay request API using Postman and verified the successful HTTP response.
- Coordinated with Shreya to test the shared Kafka integration and replay message flow


## Docker Deployment

### Prerequisites
- Docker Desktop installed and running
- Aiven Kafka account and credentials
- Aiven CA certificate (`ca.pem`)

### Configuration

1. Create your environment file:

```cmd
copy .env.example .env
```

2. Update `.env` with your Aiven Kafka password.
3. Place `ca.pem` inside `src/main/resources/`.

### Build and Run

Build the Docker image:

```cmd
docker compose build
```

Start the application:

```cmd
docker compose up -d
```

### Verify Application

Check running containers:

```cmd
docker ps
```

Check application logs:

```cmd
docker logs --tail 100 shadowbase-app
```

The application runs on:

`http://localhost:8081`

### Stop Application

```cmd
docker compose down
```

### Security

- Never commit `.env` or `ca.pem` to GitHub.
- Use `.env.example` as a template.
- Keep Kafka credentials private.
### Technologies Used
- Java
- Spring Boot
- Apache Kafka
- Aiven Kafka
- REST APIs
- Postman
- Maven
- Git and GitHub

### Key Contribution
Implemented the Kafka-based migration event and replay request pipeline, including event generation, message publishing, replay validation, and shared Aiven Kafka configuration for team integration.
