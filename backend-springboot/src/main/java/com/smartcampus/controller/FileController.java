package com.smartcampus.controller;

import com.smartcampus.model.FileDTO;
import com.smartcampus.model.FileMetadata;
import com.smartcampus.model.User;
import com.smartcampus.repository.FileRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.PythonProxyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileRepository fileRepository;
    private final UserRepository userRepository;
    private final PythonProxyService pythonProxyService;
    private final com.smartcampus.service.ChatService chatService;

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        // Forward to Python
        pythonProxyService.uploadFileToPython(file, user.getId());

        // Save metadata
        FileMetadata metadata = new FileMetadata();
        metadata.setFileName(file.getOriginalFilename());
        metadata.setFileType(file.getContentType());
        metadata.setSize(file.getSize());
        metadata.setUploadTime(LocalDateTime.now());
        metadata.setUser(user);
        fileRepository.save(metadata);

        return ResponseEntity.ok("File uploaded successfully");
    }

    @GetMapping
    public ResponseEntity<List<FileDTO>> getFiles(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<FileDTO> fileDTOs = fileRepository.findByUserId(user.getId())
                .stream()
                .map(FileDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(fileDTOs);
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<String> deleteFile(
            @PathVariable Long fileId,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        // Find the file and verify ownership
        FileMetadata file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body("Not authorized to delete this file");
        }

        // Delete from Python service (remove from embeddings)
        try {
            pythonProxyService.deleteFileFromPython(user.getId(), file.getFileName());
        } catch (Exception e) {
            System.err.println("Warning: Could not delete from Python service: " + e.getMessage());
        }

        // Delete from database
        // First delete associated chat messages to satisfy foreign key constraint
        chatService.deleteMessagesByFile(file);
        fileRepository.delete(file);

        return ResponseEntity.ok("File deleted successfully");
    }
}
