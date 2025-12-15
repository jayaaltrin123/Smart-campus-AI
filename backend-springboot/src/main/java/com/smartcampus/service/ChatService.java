package com.smartcampus.service;

import com.smartcampus.model.ChatMessage;
import com.smartcampus.model.ChatSession;
import com.smartcampus.model.FileMetadata;
import com.smartcampus.model.User;
import com.smartcampus.repository.ChatMessageRepository;
import com.smartcampus.repository.ChatSessionRepository;
import com.smartcampus.repository.FileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ChatSessionRepository chatSessionRepository;
    private final FileRepository fileRepository;

    /**
     * Save a chat message to the database
     */
    @Transactional
    public ChatMessage saveChatMessage(User user, String message, String response,
            ChatMessage.MessageType type, String fileName) {
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setUser(user);
        chatMessage.setMessage(message);
        chatMessage.setResponse(response);
        chatMessage.setType(type);

        // Link to file if filename is provided
        if (fileName != null && !fileName.isEmpty()) {
            Optional<FileMetadata> fileOpt = fileRepository.findByUserIdAndFileName(user.getId(), fileName);
            fileOpt.ifPresent(chatMessage::setFile);
        }

        return chatMessageRepository.save(chatMessage);
    }

    /**
     * Save a chat message within a session
     */
    @Transactional
    public ChatMessage saveChatMessageInSession(User user, Long sessionId, String message,
            String response, ChatMessage.MessageType type, String fileName) {
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setUser(user);
        chatMessage.setMessage(message);
        chatMessage.setResponse(response);
        chatMessage.setType(type);

        // Link to session
        chatSessionRepository.findById(sessionId).ifPresent(session -> {
            chatMessage.setSession(session);
            session.setUpdatedAt(LocalDateTime.now());
            chatSessionRepository.save(session);
        });

        // Link to file if filename is provided
        if (fileName != null && !fileName.isEmpty()) {
            Optional<FileMetadata> fileOpt = fileRepository.findByUserIdAndFileName(user.getId(), fileName);
            fileOpt.ifPresent(chatMessage::setFile);
        }

        return chatMessageRepository.save(chatMessage);
    }

    /**
     * Get all chat messages for a user
     */
    public List<ChatMessage> getUserChatHistory(Long userId) {
        return chatMessageRepository.findByUserIdOrderByTimestampDesc(userId);
    }

    /**
     * Get chat messages for a specific file
     */
    public List<ChatMessage> getChatHistoryByFile(Long userId, String fileName) {
        return chatMessageRepository.findByUserIdAndFileFileNameOrderByTimestampDesc(userId, fileName);
    }

    /**
     * Get messages in a specific session
     */
    public List<ChatMessage> getSessionMessages(Long sessionId) {
        return chatMessageRepository.findBySessionIdOrderByTimestampAsc(sessionId);
    }

    /**
     * Create a new chat session
     */
    @Transactional
    public ChatSession createSession(User user, String title) {
        ChatSession session = new ChatSession();
        session.setUser(user);
        session.setTitle(title != null ? title : "New Chat - " + LocalDateTime.now());
        return chatSessionRepository.save(session);
    }

    /**
     * Get all sessions for a user
     */
    public List<ChatSession> getUserSessions(Long userId) {
        return chatSessionRepository.findByUserIdOrderByUpdatedAtDesc(userId);
    }

    /**
     * Get a specific session (with security check)
     */
    public Optional<ChatSession> getSession(Long sessionId, Long userId) {
        return chatSessionRepository.findByIdAndUserId(sessionId, userId);
    }

    /**
     * Delete a chat session
     */
    @Transactional
    public void deleteSession(Long sessionId, Long userId) {
        chatSessionRepository.findByIdAndUserId(sessionId, userId)
                .ifPresent(chatSessionRepository::delete);
    }

    /**
     * Get total message count for a user
     */
    public Long getUserMessageCount(Long userId) {
        return chatMessageRepository.countByUserId(userId);
    }

    /**
     * Clear all chat history for a user
     */
    @Transactional
    public Long clearUserChatHistory(Long userId) {
        Long count = chatMessageRepository.countByUserId(userId);
        chatMessageRepository.deleteByUserId(userId);
        return count;
    }

    /**
     * Delete all messages associated with a file
     */
    @Transactional
    public void deleteMessagesByFile(FileMetadata file) {
        chatMessageRepository.deleteByFile(file);
    }
}
