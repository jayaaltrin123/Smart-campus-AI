package com.smartcampus.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "chat_messages")
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id")
    private ChatSession session;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_id")
    private FileMetadata file; // Optional: which PDF was referenced in this query

    @Column(nullable = false, length = 2000)
    private String message; // User's question

    @Column(nullable = false, length = 5000)
    private String response; // AI's response

    @Enumerated(EnumType.STRING)
    private MessageType type = MessageType.CHAT; // CHAT, SUMMARY, QUIZ

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime timestamp;

    public enum MessageType {
        CHAT, // Regular chat message
        SUMMARY, // Summary generation
        QUIZ // Quiz generation
    }
}
