package com.smartcampus.controller;

import com.smartcampus.model.ChatMessage;
import com.smartcampus.model.ChatSession;
import com.smartcampus.model.User;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.ChatService;
import com.smartcampus.service.PdfExportService;
import com.smartcampus.service.PythonProxyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChatController {

    private final PythonProxyService pythonProxyService;
    private final UserRepository userRepository;
    private final ChatService chatService;
    private final PdfExportService pdfExportService;

    @PostMapping("/chat")
    public ResponseEntity<String> chat(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String filename = request.get("filename");
        String query = request.get("query");
        return ResponseEntity.ok(pythonProxyService.forwardChat(query, user.getId(), filename, user));
    }

    @PostMapping("/summarize")
    public ResponseEntity<String> summarize(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String filename = request.get("filename");
        return ResponseEntity.ok(pythonProxyService.forwardSummarize(user.getId(), filename, user));
    }

    @PostMapping("/quiz")
    public ResponseEntity<String> quiz(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String filename = request.get("filename");
        return ResponseEntity.ok(pythonProxyService.forwardQuiz(user.getId(), filename, user));
    }

    // ==================== Chat History Endpoints ====================

    @GetMapping("/chat/history")
    public ResponseEntity<List<ChatMessage>> getChatHistory(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<ChatMessage> history = chatService.getUserChatHistory(user.getId());
        return ResponseEntity.ok(history);
    }

    @GetMapping("/chat/history/{filename}")
    public ResponseEntity<List<ChatMessage>> getChatHistoryByFile(
            @PathVariable String filename,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<ChatMessage> history = chatService.getChatHistoryByFile(user.getId(), filename);
        return ResponseEntity.ok(history);
    }

    // ==================== Session Management Endpoints ====================

    @GetMapping("/chat/sessions")
    public ResponseEntity<List<ChatSession>> getSessions(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<ChatSession> sessions = chatService.getUserSessions(user.getId());
        return ResponseEntity.ok(sessions);
    }

    @PostMapping("/chat/sessions")
    public ResponseEntity<ChatSession> createSession(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String title = request.get("title");
        ChatSession session = chatService.createSession(user, title);
        return ResponseEntity.ok(session);
    }

    @GetMapping("/chat/sessions/{sessionId}")
    public ResponseEntity<List<ChatMessage>> getSessionMessages(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        // Verify user owns this session
        chatService.getSession(sessionId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        List<ChatMessage> messages = chatService.getSessionMessages(sessionId);
        return ResponseEntity.ok(messages);
    }

    @DeleteMapping("/chat/sessions/{sessionId}")
    public ResponseEntity<Void> deleteSession(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        chatService.deleteSession(sessionId, user.getId());
        return ResponseEntity.ok().build();
    }

    // ==================== PDF Export Endpoints ====================

    @GetMapping("/chat/export/pdf")
    public ResponseEntity<byte[]> exportChatToPdf(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
            byte[] pdfBytes = pdfExportService.exportUserChatHistory(user.getId(), user.getUsername());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "chat-history.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/chat/export/pdf/{sessionId}")
    public ResponseEntity<byte[]> exportSessionToPdf(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
            byte[] pdfBytes = pdfExportService.exportSession(sessionId, user.getId());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "session-" + sessionId + ".pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/chat/export/pdf/message/{messageId}")
    public ResponseEntity<byte[]> exportMessageToPdf(
            @PathVariable Long messageId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
            byte[] pdfBytes = pdfExportService.exportMessage(messageId, user.getId());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "export-" + messageId + ".pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/chat/history")
    public ResponseEntity<Map<String, String>> clearChatHistory(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long deletedCount = chatService.clearUserChatHistory(user.getId());
        return ResponseEntity.ok(Map.of(
                "message", "Chat history cleared successfully",
                "deletedMessages", deletedCount.toString()));
    }
}
