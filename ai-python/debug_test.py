import requests
import json

# Test the AI service endpoints
BASE_URL = "http://localhost:8000"

def test_documents(user_id):
    """Check what documents are stored for a user"""
    response = requests.get(f"{BASE_URL}/documents/{user_id}")
    print(f"\n=== Documents for user {user_id} ===")
    print(json.dumps(response.json(), indent=2))
    return response.json()

def test_query(user_id, query, filename=None):
    """Test querying the system"""
    payload = {
        "query": query,
        "user_id": user_id,
        "filename": filename
    }
    print(f"\n=== Query Test ===")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    response = requests.post(f"{BASE_URL}/query", json=payload)
    print(f"Response: {response.text}")
    return response.text

def test_summarize(user_id, filename=None):
    """Test summarization"""
    payload = {
        "user_id": user_id,
        "filename": filename
    }
    print(f"\n=== Summarize Test ===")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    response = requests.post(f"{BASE_URL}/summarize", json=payload)
    print(f"Response: {response.text}")
    return response.text

if __name__ == "__main__":
    # Test with different user IDs
    print("Testing AI Service Debug")
    print("=" * 50)
    
    # Try common user IDs
    for user_id in ["1", 1, "2", 2]:
        docs = test_documents(user_id)
        if docs.get("documents"):
            print(f"\n✓ Found documents for user {user_id}: {docs['documents']}")
            # Try querying with the first document
            first_doc = docs['documents'][0]
            test_query(user_id, "What is this document about?", first_doc)
            break
    else:
        print("\n⚠ No documents found for any user ID")
        print("Please upload a PDF first through the frontend or use the /process endpoint")
