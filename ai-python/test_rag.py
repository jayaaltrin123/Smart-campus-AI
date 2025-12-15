import sys
import os
import logging

# Configure logging to avoid spam
logging.basicConfig(level=logging.ERROR)

# Add current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from embedding_store import store

def test_rag_flow():
    print("Testing RAG Flow...")
    
    # 1. Simulate PDF Extraction
    pages = [
        ("This is the text on page 1. It talks about AI.", 1),
        ("This is page 2. It discusses Machine Learning.", 2),
        ("Page 3 covers Deep Learning.", 3)
    ]
    print(f"Simulated extracted pages: {len(pages)}")
    
    # 2. Add to Store
    user_id = "test_user"
    filename = "test_doc.pdf"
    store.add_document(pages, user_id, filename)
    
    # 3. Verify Chunks
    chunks = store.get_all_chunks(user_id, filename)
    print(f"Total chunks stored: {len(chunks)}")
    
    # Verify metadata
    for chunk in chunks:
        print(f"Chunk: {chunk['text'][:30]}... | Page: {chunk['page']} | ID: {chunk['chunk_id']}")
        if 'page' not in chunk or 'chunk_id' not in chunk:
            print("FAILED: Missing metadata")
            return

    # 4. Search
    query = "AI"
    results = store.search(query, user_id, filename)
    print(f"Search results for '{query}': {len(results)}")
    
    if not results:
        print("FAILED: No results found")
        return
        
    first_result = results[0]
    if first_result['page'] != 1:
         print(f"FAILED: Expected page 1, got {first_result['page']}")
         return

    print("SUCCESS: RAG flow verified locally.")

if __name__ == "__main__":
    test_rag_flow()
