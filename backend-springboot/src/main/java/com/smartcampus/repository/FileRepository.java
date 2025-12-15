package com.smartcampus.repository;

import com.smartcampus.model.FileMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileRepository extends JpaRepository<FileMetadata, Long> {
    List<FileMetadata> findByUserId(Long userId);

    Optional<FileMetadata> findByUserIdAndFileName(Long userId, String fileName);
}
