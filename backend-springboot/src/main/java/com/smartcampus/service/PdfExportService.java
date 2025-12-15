package com.smartcampus.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Text;
import com.itextpdf.layout.properties.TextAlignment;
import com.smartcampus.model.ChatMessage;
import com.smartcampus.model.ChatSession;
import com.smartcampus.repository.ChatMessageRepository;
import com.smartcampus.repository.ChatSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfExportService {

        private final ChatMessageRepository chatMessageRepository;
        private final ChatSessionRepository chatSessionRepository;
        private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

        private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");

        /**
         * Export all chat history for a user to PDF
         */
        public byte[] exportUserChatHistory(Long userId, String username) throws Exception {
                List<ChatMessage> messages = chatMessageRepository.findByUserIdOrderByTimestampDesc(userId);
                return generatePdf("Complete Chat History - " + username, messages);
        }

        /**
         * Export a specific session to PDF
         */
        public byte[] exportSession(Long sessionId, Long userId) throws Exception {
                ChatSession session = chatSessionRepository.findByIdAndUserId(sessionId, userId)
                                .orElseThrow(() -> new IllegalArgumentException("Session not found"));

                List<ChatMessage> messages = chatMessageRepository.findBySessionIdOrderByTimestampAsc(sessionId);
                return generatePdf(session.getTitle(), messages);
        }

        /**
         * Export a single message to PDF
         */
        public byte[] exportMessage(Long messageId, Long userId) throws Exception {
                ChatMessage message = chatMessageRepository.findById(messageId)
                                .orElseThrow(() -> new IllegalArgumentException("Message not found"));

                if (!message.getUser().getId().equals(userId)) {
                        throw new IllegalArgumentException("Unauthorized access to message");
                }

                String title = switch (message.getType()) {
                        case SUMMARY -> "Document Summary";
                        case QUIZ -> "Quiz Result";
                        default -> "Message Export";
                };

                return generatePdf(title, List.of(message));
        }

        /**
         * Generate PDF from chat messages
         */
        private byte[] generatePdf(String title, List<ChatMessage> messages) throws Exception {
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                PdfWriter writer = new PdfWriter(baos);
                PdfDocument pdfDoc = new PdfDocument(writer);
                Document document = new Document(pdfDoc);

                // Add title
                Paragraph titleParagraph = new Paragraph(title)
                                .setFontSize(20)
                                .setBold()
                                .setTextAlignment(TextAlignment.CENTER)
                                .setMarginBottom(10);
                document.add(titleParagraph);

                // Add export date
                Paragraph dateParagraph = new Paragraph(
                                "Exported on: " + java.time.LocalDateTime.now().format(DATE_FORMATTER))
                                .setFontSize(10)
                                .setItalic()
                                .setTextAlignment(TextAlignment.CENTER)
                                .setMarginBottom(30);
                document.add(dateParagraph);

                // Add messages based on type
                for (ChatMessage message : messages) {
                        switch (message.getType()) {
                                case QUIZ -> formatQuizMessage(document, message);
                                case SUMMARY -> formatSummaryMessage(document, message);
                                default -> formatChatMessage(document, message); // Default to chat (Q&A)
                        }

                        // Add a small divider between distinct message blocks
                        document.add(new Paragraph("_________________________").setFontColor(ColorConstants.LIGHT_GRAY)
                                        .setTextAlignment(TextAlignment.CENTER).setMarginBottom(15));
                }

                document.close();
                return baos.toByteArray();
        }

        private void formatChatMessage(Document document, ChatMessage message) {
                // Question
                Paragraph questionParagraph = new Paragraph()
                                .add(new Text("Q: ").setBold())
                                .add(new Text(message.getMessage()))
                                .setMarginTop(10)
                                .setFontSize(11);
                document.add(questionParagraph);

                // Answer
                Paragraph answerParagraph = new Paragraph()
                                .add(new Text("A: ").setBold())
                                .add(new Text(message.getResponse()))
                                .setMarginTop(5)
                                .setMarginBottom(15)
                                .setFontSize(11);
                document.add(answerParagraph);
        }

        private void formatSummaryMessage(Document document, ChatMessage message) {
                // Summary Request
                document.add(new Paragraph()
                                .add(new Text("Summary Request: ").setBold())
                                .add(new Text(message.getMessage())) // e.g., "Generate summary for file.pdf"
                                .setMarginTop(10)
                                .setFontSize(11));

                // Result Header
                document.add(new Paragraph("Generated Summary:")
                                .setBold()
                                .setFontColor(ColorConstants.BLUE)
                                .setMarginTop(5));

                // Parse and format the markdown content
                String content = message.getResponse();
                if (content == null || content.isEmpty())
                        return;

                for (String line : content.split("\n")) {
                        line = line.trim();
                        if (line.isEmpty())
                                continue;

                        if (line.startsWith("## ")) {
                                // Topic Header (Level 2)
                                document.add(new Paragraph(line.substring(3))
                                                .setFontSize(14)
                                                .setBold()
                                                .setFontColor(ColorConstants.DARK_GRAY)
                                                .setMarginTop(10)
                                                .setMarginBottom(5));
                        } else if (line.startsWith("### ")) {
                                // Subtopic Header (Level 3)
                                document.add(new Paragraph(line.substring(4))
                                                .setFontSize(12)
                                                .setBold()
                                                .setFontColor(ColorConstants.MAGENTA)
                                                .setMarginTop(5)
                                                .setMarginLeft(10));
                        } else if (line.startsWith("#### ")) {
                                // Minor Header (Level 4)
                                document.add(new Paragraph(line.substring(5))
                                                .setFontSize(11)
                                                .setBold()
                                                .setMarginTop(3)
                                                .setMarginLeft(15));
                        } else if (line.startsWith("- ") || line.startsWith("* ")) {
                                // Bullet Point
                                document.add(new Paragraph("\u2022 " + line.substring(2))
                                                .setMarginLeft(20)
                                                .setFontSize(11));
                        } else {
                                // Regular Text
                                document.add(new Paragraph(line)
                                                .setFontSize(11)
                                                .setMarginBottom(5));
                        }
                }
        }

        private void formatQuizMessage(Document document, ChatMessage message) {
                document.add(new Paragraph("Quiz Generated:")
                                .setBold()
                                .setFontColor(ColorConstants.MAGENTA)
                                .setMarginTop(10)
                                .setFontSize(12));

                try {
                        String jsonResponse = message.getResponse();
                        // Parse JSON array of objects
                        com.fasterxml.jackson.databind.JsonNode rootNode = objectMapper.readTree(jsonResponse);

                        if (rootNode.isArray()) {
                                int qCount = 1;
                                for (com.fasterxml.jackson.databind.JsonNode node : rootNode) {
                                        // Question Text
                                        String qText = node.path("question").asText("Unknown Question");
                                        document.add(new Paragraph("Question " + qCount + ": " + qText)
                                                        .setBold()
                                                        .setMarginTop(5));

                                        // Options
                                        com.fasterxml.jackson.databind.JsonNode optionsNode = node.path("options");
                                        if (optionsNode.isArray()) {
                                                com.itextpdf.layout.element.List pdfList = new com.itextpdf.layout.element.List()
                                                                .setSymbolIndent(12)
                                                                .setListSymbol("\u2022")
                                                                .setMarginLeft(15);

                                                for (com.fasterxml.jackson.databind.JsonNode opt : optionsNode) {
                                                        pdfList.add(new com.itextpdf.layout.element.ListItem(
                                                                        opt.asText()));
                                                }
                                                document.add(pdfList);
                                        }

                                        // Correct Answer
                                        String answer = node.path("answer").asText();
                                        document.add(new Paragraph("Correct Answer: " + answer)
                                                        .setFontColor(ColorConstants.GREEN)
                                                        .setItalic()
                                                        .setMarginLeft(15)
                                                        .setMarginBottom(10));

                                        qCount++;
                                }
                        } else {
                                // Fallback if not an array (e.g. error message)
                                document.add(new Paragraph(jsonResponse));
                        }

                } catch (Exception e) {
                        // Fallback if parsing fails
                        document.add(new Paragraph("Error parsing quiz content: " + message.getResponse()));
                }
        }
}
