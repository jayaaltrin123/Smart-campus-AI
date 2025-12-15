import faiss
import pickle
import os
import numpy as np
from sentence_transformers import SentenceTransformer
from langchain.text_splitter import RecursiveCharacterTextSplitter

import logging
import threading

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmbeddingStore:
    def __init__(self, persist_dir="./data"):
        self.persist_dir = persist_dir
        os.makedirs(persist_dir, exist_ok=True)
        
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.dimension = 384
        self.index = faiss.IndexFlatL2(self.dimension)
        self.metadata = []  # List of dicts: {'text': chunk, 'user_id': user_id, 'source': filename}
        self.text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        self.lock = threading.Lock()
        self.documents = set() # Set of (user_id, filename) tuples
        
        # Load persisted data if exists
        self._load_from_disk()

    def _save_to_disk(self):
        """Save index and metadata to disk"""
        try:
            # Save FAISS index
            faiss.write_index(self.index, os.path.join(self.persist_dir, "index.faiss"))
            
            # Save metadata and documents
            with open(os.path.join(self.persist_dir, "metadata.pkl"), "wb") as f:
                pickle.dump({
                    "metadata": self.metadata,
                    "documents": self.documents
                }, f)
            logger.info("Data persisted to disk successfully")
        except Exception as e:
            logger.error(f"Failed to persist data: {e}")

    def _load_from_disk(self):
        """Load index and metadata from disk"""
        try:
            index_path = os.path.join(self.persist_dir, "index.faiss")
            metadata_path = os.path.join(self.persist_dir, "metadata.pkl")
            
            if os.path.exists(index_path) and os.path.exists(metadata_path):
                # Load FAISS index
                self.index = faiss.read_index(index_path)
                
                # Load metadata and documents
                with open(metadata_path, "rb") as f:
                    data = pickle.load(f)
                    self.metadata = data["metadata"]
                    self.documents = data["documents"]
                
                logger.info(f"Loaded {len(self.metadata)} chunks and {len(self.documents)} documents from disk")
            else:
                logger.info("No persisted data found, starting fresh")
        except Exception as e:
            logger.error(f"Failed to load persisted data: {e}")

    def add_document(self, pages: list, user_id: str, filename: str):
        all_chunks = []
        all_embeddings = []
        
        chunk_counter = 0
        
        for text, page_num in pages:
            chunks = self.text_splitter.split_text(text)
            if not chunks:
                continue
                
            embeddings = self.model.encode(chunks)
            
            for i, chunk in enumerate(chunks):
                chunk_counter += 1
                all_chunks.append({
                    'text': chunk,
                    'user_id': user_id,
                    'source': filename,
                    'page': page_num,
                    'chunk_id': chunk_counter
                })
                all_embeddings.append(embeddings[i])

        if not all_chunks:
            logger.warning(f"No chunks generated for file: {filename}")
            return

        with self.lock:
            if len(all_embeddings) > 0:
                self.index.add(np.array(all_embeddings).astype('float32'))
            
            self.metadata.extend(all_chunks)
            
            self.documents.add((user_id, filename))
            logger.info(f"Added {len(all_chunks)} chunks from {filename}. Index size: {self.index.ntotal}")
            
            # Persist to disk
            self._save_to_disk()

    def search(self, query: str, user_id: str, filename: str = None, k: int = 10):
        with self.lock:
            query_vector = self.model.encode([query]).astype('float32')
            D, I = self.index.search(query_vector, k * 5) # Retrieve more to filter
            
            results = []
            for idx in I[0]:
                if idx < 0: continue
                
                if idx < len(self.metadata):
                    meta = self.metadata[idx]
                    if meta['user_id'] == user_id:
                        if filename and meta['source'] != filename:
                            continue
                        results.append(meta)
                        if len(results) >= k:
                            break
                else:
                    logger.error(f"Index out of range: idx={idx}")
                    
            return results

    def get_all_chunks(self, user_id: str, filename: str = None):
        with self.lock:
            if filename:
                return [meta for meta in self.metadata if meta['user_id'] == user_id and meta['source'] == filename]
            return [meta for meta in self.metadata if meta['user_id'] == user_id]

    def get_user_documents(self, user_id: str):
        with self.lock:
            return list(set([doc[1] for doc in self.documents if doc[0] == user_id]))

    def delete_document(self, user_id: str, filename: str):
        with self.lock:
            # Check if document exists
            if (user_id, filename) not in self.documents:
                return False
            
            # Find indices to remove
            indices_to_remove = []
            for i, meta in enumerate(self.metadata):
                if meta['user_id'] == user_id and meta['source'] == filename:
                    indices_to_remove.append(i)
            
            if not indices_to_remove:
                return False
            
            # Remove from metadata (in reverse order to maintain indices)
            for i in sorted(indices_to_remove, reverse=True):
                del self.metadata[i]
            
            # Remove from documents set
            self.documents.discard((user_id, filename))
            
            # Rebuild the index with remaining embeddings
            if self.metadata:
                embeddings = self.model.encode([m['text'] for m in self.metadata])
                self.index = faiss.IndexFlatL2(self.dimension)
                self.index.add(np.array(embeddings).astype('float32'))
            else:
                self.index = faiss.IndexFlatL2(self.dimension)
            
            logger.info(f"Deleted document {filename} for user {user_id}. Remaining chunks: {len(self.metadata)}")
            
            # Persist to disk
            self._save_to_disk()
            
            return True

# Singleton instance
store = EmbeddingStore()
