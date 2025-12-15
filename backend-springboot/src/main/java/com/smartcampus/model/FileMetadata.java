package com.smartcampus.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "files")
public class FileMetadata {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fileName;
    private String fileType;
    private Long size;
    private LocalDateTime uploadTime;

    @Column(length = 500)
    private String filePath; // Storage path for the uploaded file

    @Enumerated(EnumType.STRING)
    private FileStatus status = FileStatus.UPLOADED; // Processing status

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public enum FileStatus {
        UPLOADED, // File uploaded but not processed
        PROCESSING, // Currently being processed by AI
        READY, // Available for queries
        FAILED // Processing failed
    }
}
