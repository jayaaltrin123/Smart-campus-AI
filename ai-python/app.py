from fastapi import FastAPI, UploadFile, File, Form, Body, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Union
import uvicorn
from document_loader import extract_text_from_pdf, extract_text_from_image_file
from embedding_store import store
from query_engine import engine

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QueryRequest(BaseModel):
    query: str
    user_id: Union[int, str]
    filename: Optional[str] = None

class SummarizeRequest(BaseModel):
    user_id: Union[int, str]
    filename: Optional[str] = None

class QuizRequest(BaseModel):
    user_id: Union[int, str]
    filename: Optional[str] = None

def process_document_task(content: bytes, user_id: str, filename: str):
    """Process uploaded document (PDF or image) and extract text."""
    try:
        user_id = str(user_id)  # Convert to string for consistency
        
        # Determine file type based on filename extension
        filename_lower = filename.lower()
        
        if filename_lower.endswith('.pdf'):
            # Process as PDF
            pages = extract_text_from_pdf(content)
        elif filename_lower.endswith(('.jpg', '.jpeg', '.png', '.gif', '.bmp')):
            # Process as image
            pages = extract_text_from_image_file(content, filename)
        else:
            print(f"ERROR: Unsupported file type: {filename}")
            return
        
        store.add_document(pages, user_id, filename)
    except Exception as e:
        print(f"ERROR: Document processing failed: {e}")

@app.post("/process")
async def process_document(background_tasks: BackgroundTasks, file: UploadFile = File(...), user_id: str = Form(...)):
    content = await file.read()
    background_tasks.add_task(process_document_task, content, user_id, file.filename)
    return {"status": "success", "message": "Document processing started in background."}

@app.get("/documents/{user_id}")
async def get_documents(user_id: str):
    user_id = str(user_id)  # Convert to string for consistency
    docs = store.get_user_documents(user_id)
    return {"documents": docs}

@app.post("/query")
async def query_docs(request: QueryRequest):
    import logging
    logger = logging.getLogger(__name__)
    
    user_id = str(request.user_id)  # Convert to string for consistency
    # Handle empty string as None
    filename = request.filename if request.filename and request.filename.strip() else None
    
    # Debug logging
    logger.info(f"=== QUERY DEBUG ===")
    logger.info(f"Query: {request.query}")
    logger.info(f"User ID: {user_id}")
    logger.info(f"Filename (original): {request.filename}")
    logger.info(f"Filename (processed): {filename}")
    logger.info(f"Total documents in store: {len(store.documents)}")
    logger.info(f"Total metadata chunks: {len(store.metadata)}")
    logger.info(f"User documents: {store.get_user_documents(user_id)}")
    
    results = store.search(request.query, user_id, filename)
    
    logger.info(f"Search results count: {len(results)}")
    if results:
        logger.info(f"First result: {results[0]['source']} - Page {results[0]['page']}")
    
    if not results:
        logger.warning(f"No results found for user {user_id}, filename: {filename}")
        return "Not found in your materials."
    
    context = "\n\n".join([f"[Page {r['page']}, Chunk {r['chunk_id']}] {r['text']}" for r in results])
    answer = engine.query(context, request.query)
    
    return answer

@app.post("/summarize")
async def summarize_docs(request: SummarizeRequest):
    user_id = str(request.user_id)  # Convert to string for consistency
    # Handle empty string as None
    filename = request.filename if request.filename and request.filename.strip() else None
    
    chunks = store.get_all_chunks(user_id, filename)
    if not chunks:
        return "No documents found."
    
    # Simple strategy: take first 5 chunks for summary to avoid token limit in this demo
    # In production, use map-reduce or similar
    context = "\n\n".join([f"[Page {c['page']}] {c['text']}" for c in chunks[:5]])
    summary = engine.summarize(context)
    
    # Return as plain text to avoid double-JSON-encoding in Java proxy
    from fastapi.responses import Response
    return Response(content=summary, media_type="text/plain")

@app.post("/quiz")
async def generate_quiz(request: QuizRequest):
    user_id = str(request.user_id)  # Convert to string for consistency
    # Handle empty string as None
    filename = request.filename if request.filename and request.filename.strip() else None
    
    chunks = store.get_all_chunks(user_id, filename)
    if not chunks:
        return "No documents found."
    
    # Take random chunks
    import random
    selected_chunks = random.sample(chunks, min(len(chunks), 3))
    context = "\n\n".join([f"[Page {c['page']}] {c['text']}" for c in selected_chunks])
    quiz = engine.generate_quiz(context)
    
    # Return as JSON to prevent double-string-encoding
    from fastapi.responses import Response
    return Response(content=quiz, media_type="application/json")

class DeleteRequest(BaseModel):
    user_id: Union[int, str]
    filename: str

@app.post("/delete")
async def delete_document(request: DeleteRequest):
    user_id = str(request.user_id)
    deleted = store.delete_document(user_id, request.filename)
    if deleted:
        return {"status": "success", "message": f"Document {request.filename} deleted."}
    return {"status": "not_found", "message": "Document not found."}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
