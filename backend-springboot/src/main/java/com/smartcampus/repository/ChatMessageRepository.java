package com.smartcampus.repository;

import com.smartcampus.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // Find all messages for a specific user, ordered by timestamp (newest first)
    List<ChatMessage> findByUserIdOrderByTimestampDesc(Long userId);

    // Find all messages for a specific user and file, ordered by timestamp
    List<ChatMessage> findByUserIdAndFileFileNameOrderByTimestampDesc(Long userId, String filename);

    // Find all messages in a specific session, ordered chronologically
    List<ChatMessage> findBySessionIdOrderByTimestampAsc(Long sessionId);

    // Find all messages for a user in a specific session
    List<ChatMessage> findByUserIdAndSessionIdOrderByTimestampAsc(Long userId, Long sessionId);

    // Count total messages for a user
    Long countByUserId(Long userId);

    // Get recent messages for a user (last N messages)
    @Query("SELECT cm FROM ChatMessage cm WHERE cm.user.id = :userId ORDER BY cm.timestamp DESC")
    List<ChatMessage> findRecentMessagesByUserId(Long userId);

    // Delete all messages for a user
    void deleteByUserId(Long userId);

    // Delete all messages associated with a file
    void deleteByFile(com.smartcampus.model.FileMetadata file);
}
