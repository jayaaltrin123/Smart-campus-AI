import React, { useState, useEffect } from 'react';
import axios from 'axios';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const DocumentList = ({ userId, selectedDocument, onSelectDocument }) => {
    const [documents, setDocuments] = useState([]);
    const [deleting, setDeleting] = useState(null);

    const fetchDocuments = async () => {
        try {
            const response = await axios.get('/api/files', getAuthHeader());
            console.log('Files response:', response.data);

            if (!response.data || !Array.isArray(response.data)) {
                setDocuments([]);
                return;
            }

            // Store full file objects (id and fileName)
            const files = response.data
                .filter(file => file && file.fileName)
                .map(file => ({ id: file.id, fileName: file.fileName }));
            setDocuments(files);
        } catch (error) {
            console.error("Error fetching documents:", error);
            setDocuments([]);
        }
    };

    const handleDelete = async (fileId, fileName, e) => {
        e.stopPropagation(); // Don't trigger select

        if (!window.confirm(`Delete "${fileName}"? This will also remove it from the AI context.`)) {
            return;
        }

        setDeleting(fileId);
        try {
            await axios.delete(`/api/files/${fileId}`, getAuthHeader());
            // If we were viewing this document, clear selection
            if (selectedDocument === fileName) {
                onSelectDocument(null);
            }
            // Refresh the list
            fetchDocuments();
        } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document");
        } finally {
            setDeleting(null);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchDocuments();
            const interval = setInterval(fetchDocuments, 5000);
            return () => clearInterval(interval);
        }
    }, [userId]);

    return (
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold mb-3">Your Documents</h3>
            {documents.length === 0 ? (
                <p className="text-gray-500 text-sm">No documents uploaded yet.</p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => onSelectDocument(null)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${selectedDocument === null
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        All Documents
                    </button>
                    {documents.map((doc) => (
                        <div key={doc.id} className="relative group">
                            <button
                                onClick={() => onSelectDocument(doc.fileName)}
                                className={`px-3 py-1 pr-8 rounded-full text-sm transition-colors ${selectedDocument === doc.fileName
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {doc.fileName.length > 25
                                    ? doc.fileName.substring(0, 22) + '...'
                                    : doc.fileName}
                            </button>
                            <button
                                onClick={(e) => handleDelete(doc.id, doc.fileName, e)}
                                disabled={deleting === doc.id}
                                className={`absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full 
                                    flex items-center justify-center text-xs
                                    ${selectedDocument === doc.fileName
                                        ? 'bg-blue-500 text-white hover:bg-red-500'
                                        : 'bg-gray-200 text-gray-600 hover:bg-red-500 hover:text-white'
                                    }
                                    ${deleting === doc.id ? 'opacity-50 cursor-not-allowed' : ''}
                                    transition-colors`}
                                title="Delete document"
                            >
                                {deleting === doc.id ? '...' : '×'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DocumentList;
