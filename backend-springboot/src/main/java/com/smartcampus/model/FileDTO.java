package com.smartcampus.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Data Transfer Object for FileMetadata to avoid circular JSON serialization
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class FileDTO {
    private Long id;
    private String fileName;
    private String fileType;
    private Long size;
    private LocalDateTime uploadTime;
    private String filePath;
    private String status;

    public static FileDTO fromEntity(FileMetadata fileMetadata) {
        return new FileDTO(
                fileMetadata.getId(),
                fileMetadata.getFileName(),
                fileMetadata.getFileType(),
                fileMetadata.getSize(),
                fileMetadata.getUploadTime(),
                fileMetadata.getFilePath(),
                fileMetadata.getStatus() != null ? fileMetadata.getStatus().name() : null);
    }
}
