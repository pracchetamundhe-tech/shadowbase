
package com.shadowbase.shadowbase;

import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@Testcontainers
class ShadowbaseApplicationTests {

	@Container
	static MySQLContainer mysql = new MySQLContainer("mysql:8.4")
			.withDatabaseName("shadowbase_test")
			.withUsername("testuser")
			.withPassword("testpass");

	@Test
	void mysqlContainerStartsSuccessfully() {
		assertTrue(mysql.isRunning());
	}

	@Test
	void shouldConnectToMySQLAndExecuteQuery() throws Exception {

		try (Connection connection = DriverManager.getConnection(
				mysql.getJdbcUrl(),
				mysql.getUsername(),
				mysql.getPassword());

				Statement statement = connection.createStatement();

				ResultSet result = statement.executeQuery("SELECT 1")) {

			result.next();

			assertEquals(1, result.getInt(1));
		}
	}
}
