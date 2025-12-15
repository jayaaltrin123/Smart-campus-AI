import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class QueryEngine:
    def __init__(self):
        # Initialize OpenAI client. 
        # Note: The user needs to set OPENAI_API_KEY in .env
        # For OpenRouter or other providers, base_url can be adjusted.
        self.client = OpenAI(
            api_key=os.getenv("OPENAI_API_KEY", "sk-dummy-key-to-allow-startup"),
            base_url=os.getenv("OPENAI_BASE_URL") # Optional for OpenRouter
        )

    def query(self, context: str, question: str) -> str:
        if not self.client.api_key or self.client.api_key == "sk-dummy-key-to-allow-startup" or self.client.api_key == "sk-placeholder-please-replace-with-your-actual-key":
            return f"[MOCK RESPONSE] Based on the context, the answer to '{question}' is found in the documents. (Real AI generation requires a valid API Key)"

        prompt = f"""
CONTEXT:
{context}

QUESTION:
{question}

RULES:
- Answer ONLY from context.
- If answer is not in context, reply "Not found in your materials."

- Think step-by-step before answering to ensure accuracy.
"""
        try:
            response = self.client.chat.completions.create(
                model="openai/gpt-3.5-turbo", # Explicitly use openai/ prefix for OpenRouter
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that answers questions based on the provided context."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=500 # Limit output tokens to save credits
            )
            return response.choices[0].message.content
        except Exception as e:
            if "insufficient_quota" in str(e) or "402" in str(e):
                return "[ERROR] OpenRouter/OpenAI Credit Limit Exceeded. \n\n[MOCK RESPONSE] Simulated answer: The document discusses the core concepts of the subject matter."
            return f"[ERROR] Failed to generate answer: {str(e)}"

    def summarize(self, context: str) -> str:
        if not self.client.api_key or self.client.api_key == "sk-dummy-key-to-allow-startup" or self.client.api_key == "sk-placeholder-please-replace-with-your-actual-key":
            return """[MOCK SUMMARY] This is a generated summary of the uploaded documents. 

The document appears to cover various topics related to the course material including fundamental concepts, theoretical frameworks, and practical applications. Key sections discuss definitions, methodologies, and examples that illustrate important principles. 

The material provides comprehensive coverage of the subject matter with detailed explanations and supporting information. (Real AI generation requires a valid API Key)"""

        prompt = f"""Create a structured and comprehensive summary of the following text.

REQUIREMENTS:
- STRICTLY follow this structure:
  ## Topic Name
  ### Subtopic Name
  [Content for this subtopic]
  
  ## Next Topic Name
  ### Next Subtopic Name
  [Content]

- Cover ALL major topics and key concepts thoroughly.
- Include specific details, examples, and elaborations.
- Use clear and professional language.
- Ensure every major section of the source text is represented as a "Topic" (Level 2 Header).
- Ensure detailed breakdowns are represented as "Subtopics" (Level 3 Header).
- DO NOT use Level 4 Headers (####). Use bullet points instead for further nesting.

TEXT TO SUMMARIZE:
{context}

Provide a full, elaborate summary that captures the complete essence and details of the document using the requested structure."""
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that creates comprehensive, detailed summaries."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=2000  # Increased for detailed summaries
            )
            return response.choices[0].message.content
        except Exception as e:
            if "insufficient_quota" in str(e):
                return """[ERROR] OpenAI API Quota Exceeded. 

[MOCK SUMMARY] Simulated comprehensive summary: The uploaded text covers key topics in the field with extensive detail. Main sections include:

## 1. Introduction and Background
### Fundamental Definitions
The document defines key terms...
### Historical Context
It traces the development of...

## 2. Core Content
### Theoretical Frameworks
The text elaborates on...
### Methodological Approaches
Various methods are discussed...

## 3. Conclusions
### Key Findings
The main takeaways are...
### Future Trends
The document suggests..."""
            return f"[ERROR] Failed to generate summary: {str(e)}"

    def generate_quiz(self, context: str) -> str:
        # Mock Response in JSON format
        if not self.client.api_key or self.client.api_key == "sk-dummy-key-to-allow-startup" or self.client.api_key == "sk-placeholder-please-replace-with-your-actual-key":
            import json
            mock_quiz = [
                {
                    "question": "What is the main topic of this document?",
                    "options": ["Artificial Intelligence", "Cooking", "Sports", "History"],
                    "answer": "Artificial Intelligence",
                    "points": 10
                },
                {
                    "question": "Which concept was discussed?",
                    "options": ["Machine Learning", "Baking", "Swimming", "Painting"],
                    "answer": "Machine Learning",
                    "points": 10
                },
                {
                    "question": "Is this a mock question?",
                    "options": ["Yes", "No", "Maybe", "I don't know"],
                    "answer": "Yes",
                    "points": 5
                }
            ]
            return json.dumps(mock_quiz)

        prompt = f"""
Generate 3 multiple choice questions based on the following text.
Return the output as a valid JSON array of objects.
Each object must have the following fields:
- "question": The question string
- "options": An array of 4 strings (the possible answers)
- "answer": The string matching the correct option exactly
- "points": An integer value (e.g., 10)

IMPORTANT: The output must be raw JSON only. Do not wrap it in markdown code blocks.

Text:
{context}
"""
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that outputs only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1000
            )
            content = response.choices[0].message.content
            # Ensure we get just the JSON part if the model adds markdown code blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            return content
        except Exception as e:
            import json
            error_msg = str(e)
            if "insufficient_quota" in error_msg or "402" in error_msg:
                 error_quiz = [
                    {
                        "question": "Error: API Quota Exceeded. Please check billing.",
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "answer": "Option A",
                        "points": 0
                    }
                ]
                 return json.dumps(error_quiz)
            
            # Return a generic error question so the UI doesn't break
            generic_error_quiz = [
                {
                    "question": f"Error generating quiz: {error_msg[:50]}...",
                    "options": ["Retry later", "Check logs", "Contact support", "Ignore"],
                    "answer": "Retry later",
                    "points": 0
                }
            ]
            return json.dumps(generic_error_quiz)

engine = QueryEngine()
