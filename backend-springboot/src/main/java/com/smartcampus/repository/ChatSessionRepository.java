package com.smartcampus.repository;

import com.smartcampus.model.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {

    // Find all sessions for a user, ordered by most recently updated
    List<ChatSession> findByUserIdOrderByUpdatedAtDesc(Long userId);

    // Find all sessions for a user, ordered by creation date
    List<ChatSession> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Find a specific session by ID and user (for security)
    Optional<ChatSession> findByIdAndUserId(Long sessionId, Long userId);

    // Count total sessions for a user
    Long countByUserId(Long userId);
}
