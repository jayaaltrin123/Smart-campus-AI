# Demo Script: Smart Campus Assistant

## 1. Introduction (1 min)
- "Welcome to the Smart Campus Assistant demo."
- "This tool helps students interact with their lecture notes using AI."
- "It uses a microservices architecture: Spring Boot for security/management and Python FastAPI for AI processing."

## 2. Registration & Login (2 mins)
- **Action**: Open the React App.
- **Action**: Click "Register". Create a user `student1` / `password`.
- **Action**: Login with the new credentials.
- **Observation**: Redirected to the Dashboard. JWT is stored in LocalStorage.

## 3. Uploading Lecture Notes (2 mins)
- **Action**: Drag and drop a sample PDF (e.g., "Introduction to AI.pdf").
- **Observation**: "Upload successful!" message.
- **Backend Check**: Show Spring Boot logs receiving the file and forwarding to Python. Show Python logs extracting text and updating FAISS index.

## 4. Context-Aware Chat (3 mins)
- **Action**: Type a question: "What is the definition of AI?"
- **Observation**: System answers based on the PDF.
- **Action**: Type a question NOT in the PDF: "How do I bake a cake?"
- **Observation**: System replies "Not found in your materials." (Demonstrates hallucination prevention).

## 5. Summary & Quiz (2 mins)
- **Action**: Click "Generate Summary".
- **Observation**: A concise summary of the uploaded PDF appears.
- **Action**: Click "Generate Quiz".
- **Observation**: 3 Multiple Choice Questions are generated.

## 6. Conclusion (1 min)
- "This demonstrates the power of RAG (Retrieval-Augmented Generation) in an educational context."
- "The system is modular, secure, and scalable."
