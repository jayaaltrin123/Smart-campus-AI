import sys
import os
from dotenv import load_dotenv

# Add current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from query_engine import engine

def test_query():
    print("Testing Query Engine...")
    context = "Artificial Intelligence (AI) is intelligence demonstrated by machines, as opposed to the natural intelligence displayed by humans or animals."
    question = "What is AI?"
    
    print(f"Context: {context}")
    print(f"Question: {question}")
    
    answer = engine.query(context, question)
    print(f"Answer: {answer}")

if __name__ == "__main__":
    test_query()
