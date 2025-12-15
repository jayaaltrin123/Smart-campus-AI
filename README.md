# Smart Campus Assistant

An AI-powered campus assistant where students can upload lecture PDFs, ask context-aware questions, and generate summaries/quizzes.

## Tech Stack
- **Frontend**: React, TailwindCSS, Axios
- **Backend 1**: Spring Boot 3 (Authentication, File Management, Proxy)
- **Backend 2**: Python FastAPI (AI Engine, RAG, FAISS, LangChain)
- **Database**: H2 (In-memory for demo) / MySQL compatible

## Prerequisites
- Java 17+
- Python 3.9+
- Node.js 18+
- OpenAI API Key

## Setup & Running

### 1. Python AI Engine
```bash
cd ai-python
pip install -r requirements.txt
# Create .env file with OPENAI_API_KEY
uvicorn app:app --reload --port 8000
```

### 2. Spring Boot Backend
```bash
cd backend-springboot
./mvnw spring-boot:run
# Server runs on http://localhost:8080
```

### 3. React Frontend
```bash
cd frontend-react
npm install
npm run dev
# App runs on http://localhost:5173
```

## Features
1.  **User Auth**: Register & Login with JWT.
2.  **Upload**: Drag-and-drop PDF upload.
3.  **RAG Chat**: Ask questions based *only* on uploaded documents.
4.  **Summary**: Generate summaries of your notes.
5.  **Quiz**: Generate MCQs from your notes.
6.  **Mock Mode**: If no valid OpenAI API Key is provided, the system runs in "Mock Mode", returning simulated responses for testing purposes.

## API Documentation
- **Spring Boot**: `http://localhost:8080/swagger-ui.html` (if enabled)
- **FastAPI**: `http://localhost:8000/docs`
