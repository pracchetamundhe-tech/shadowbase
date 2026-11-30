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

**Week 4 – Shared Kafka and Aiven Integration**
- Configured a shared Aiven Kafka broker for team integration.
- Updated Kafka producer and consumer connection settings.
- Configured SASL_SSL authentication using SCRAM-SHA-256.
- Added PEM certificate-based SSL trust configuration.
- Used environment variables for secure credential and certificate path management.
- Pushed the latest Kafka configuration changes to the `bhumika` GitHub branch.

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
