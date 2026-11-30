package com.shadowbase.shadowbase.repository;

import com.shadowbase.shadowbase.entity.Migration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface MigrationRepository extends JpaRepository<Migration, Long> {

    long countByStatus(String status);

    List<Migration> findByMigrationNameContainingIgnoreCase(String migrationName);

    Page<Migration> findAll(Pageable pageable);
}