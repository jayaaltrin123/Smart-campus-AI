package com.smartcampus.service;

import com.smartcampus.model.ChatMessage;
import com.smartcampus.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PythonProxyService {

    @Value("${python.service.url}")
    private String pythonServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ChatService chatService;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    public String uploadFileToPython(MultipartFile file, Long userId) throws IOException {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename();
            }
        });
        body.add("user_id", userId);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(
                pythonServiceUrl + "/process",
                requestEntity,
                String.class);

        return response.getBody();
    }

    public String forwardChat(String query, Long userId, String filename, User user) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "query", query,
                "user_id", userId,
                "filename", filename != null ? filename : "");

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(
                pythonServiceUrl + "/query",
                requestEntity,
                String.class);

        String aiResponse = response.getBody();
        Long messageId = null;

        // Save to database
        try {
            ChatMessage saved = chatService.saveChatMessage(user, query, aiResponse, ChatMessage.MessageType.CHAT,
                    filename);
            messageId = saved.getId();
        } catch (Exception e) {
            System.err.println("Failed to save chat message: " + e.getMessage());
        }

        // Return JSON with content and ID
        try {
            return objectMapper.writeValueAsString(Map.of(
                    "content", aiResponse,
                    "messageId", messageId != null ? messageId : -1));
        } catch (Exception e) {
            return aiResponse; // Fallback
        }
    }

    public String forwardSummarize(Long userId, String filename, User user) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "user_id", userId,
                "filename", filename != null ? filename : "");

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(
                pythonServiceUrl + "/summarize",
                requestEntity,
                String.class);

        String summary = response.getBody();
        Long messageId = null;

        // Save to database
        try {
            ChatMessage saved = chatService.saveChatMessage(user, "Generate summary", summary,
                    ChatMessage.MessageType.SUMMARY, filename);
            messageId = saved.getId();
        } catch (Exception e) {
            System.err.println("Failed to save summary: " + e.getMessage());
        }

        // Return JSON with content and ID
        try {
            return objectMapper.writeValueAsString(Map.of(
                    "content", summary,
                    "messageId", messageId != null ? messageId : -1));
        } catch (Exception e) {
            return summary; // Fallback to just string on serialization error
        }
    }

    public String forwardQuiz(Long userId, String filename, User user) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "user_id", userId,
                "filename", filename != null ? filename : "");

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(
                pythonServiceUrl + "/quiz",
                requestEntity,
                String.class);

        String quiz = response.getBody();
        Long messageId = null;

        // Save to database
        try {
            ChatMessage saved = chatService.saveChatMessage(user, "Generate quiz", quiz, ChatMessage.MessageType.QUIZ,
                    filename);
            messageId = saved.getId();
        } catch (Exception e) {
            System.err.println("Failed to save quiz: " + e.getMessage());
        }

        // Return JSON with content and ID
        try {
            return objectMapper.writeValueAsString(Map.of(
                    "content", quiz,
                    "messageId", messageId != null ? messageId : -1));
        } catch (Exception e) {
            return quiz; // Fallback
        }
    }

    public void deleteFileFromPython(Long userId, String filename) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "user_id", userId,
                "filename", filename);

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            restTemplate.postForEntity(
                    pythonServiceUrl + "/delete",
                    requestEntity,
                    String.class);
        } catch (Exception e) {
            System.err.println("Failed to delete from Python service: " + e.getMessage());
        }
    }
}
