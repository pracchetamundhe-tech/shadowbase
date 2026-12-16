
package com.shadowbase.shadowbase.config;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

@Configuration
public class ShadowDbConfig {

    @Primary
    @Bean(name = "shadowDataSource")
    public DataSource shadowDataSource(
            @Value("${DB_PASSWORD}") String dbPassword) {

        DriverManagerDataSource dataSource = new DriverManagerDataSource();

        dataSource.setDriverClassName("com.mysql.cj.jdbc.Driver");
        dataSource.setUrl("jdbc:mysql://host.docker.internal:3307/shadowdb");
        dataSource.setUsername("root");
        dataSource.setPassword(dbPassword);

        return dataSource;
    }

    @Bean(name = "shadowJdbcTemplate")
    public JdbcTemplate shadowJdbcTemplate(
            @Qualifier("shadowDataSource") DataSource dataSource) {

        return new JdbcTemplate(dataSource);
    }

    @Bean(name = "productionDataSource")
    public DataSource productionDataSource(
            @Value("${DB_PASSWORD}") String dbPassword) {

        DriverManagerDataSource dataSource = new DriverManagerDataSource();

        dataSource.setDriverClassName("com.mysql.cj.jdbc.Driver");
        dataSource.setUrl("jdbc:mysql://host.docker.internal:3307/productiondb");
        dataSource.setUsername("root");
        dataSource.setPassword(dbPassword);

        return dataSource;
    }

    @Bean(name = "productionJdbcTemplate")
    public JdbcTemplate productionJdbcTemplate(
            @Qualifier("productionDataSource") DataSource dataSource) {

        return new JdbcTemplate(dataSource);
    }
}
