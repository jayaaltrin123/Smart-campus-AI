import React, { useState } from 'react';
import axios from 'axios';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const Summary = ({ userId, selectedDocument }) => {
    const [summary, setSummary] = useState('');
    const [messageId, setMessageId] = useState(null);
    const [loading, setLoading] = useState(false);

    const generateSummary = async () => {
        setLoading(true);
        setMessageId(null);
        try {
            const response = await axios.post('/api/summarize', {
                filename: selectedDocument
            }, getAuthHeader());

            if (typeof response.data === 'object' && response.data.content) {
                setSummary(response.data.content);
                setMessageId(response.data.messageId);
            } else {
                setSummary(response.data);
            }
        } catch (error) {
            console.error("Summary error:", error);
            setSummary('Error generating summary.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!messageId) return;
        try {
            const response = await axios.get(`/api/chat/export/pdf/message/${messageId}`, {
                ...getAuthHeader(),
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'summary.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    const formatSummary = (text) => {
        if (!text) return null;

        const lines = text.split('\n');
        return lines.map((line, index) => {
            // Main Topics (##)
            if (line.match(/^##\s+/)) {
                return (
                    <div key={index} className="mt-8 mb-4 border-b border-purple-200 pb-2">
                        <h3 className="text-2xl font-bold text-indigo-800">
                            {line.replace(/^##\s+/, '')}
                        </h3>
                    </div>
                );
            }
            // Subtopics (###)
            if (line.match(/^###\s+/)) {
                return (
                    <h4 key={index} className="text-xl font-semibold mt-6 mb-3 text-purple-700 pl-2 border-l-4 border-purple-300">
                        {line.replace(/^###\s+/, '')}
                    </h4>
                );
            }
            // Minor Subtopics (####) - handle to prevent raw markdown display
            if (line.match(/^####\s+/)) {
                return (
                    <h5 key={index} className="text-lg font-semibold mt-4 mb-2 text-indigo-700 pl-4 border-l-2 border-indigo-200">
                        {line.replace(/^####\s+/, '')}
                    </h5>
                );
            }
            // Bullet points
            if (line.trim().startsWith('- ')) {
                return <li key={index} className="ml-6 my-2 text-gray-700 list-disc">{line.replace(/^-\s+/, '')}</li>;
            }
            // Numbered lists
            if (line.match(/^\d+\.\s+/)) {
                return <div key={index} className="ml-6 my-2 text-gray-700 font-medium">{line}</div>;
            }
            // Empty lines
            if (line.trim() === '') {
                return <div key={index} className="h-2"></div>;
            }
            // Regular paragraphs
            return <p key={index} className="my-2 text-gray-800 leading-relaxed text-lg">{line}</p>;
        });
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
                <h2 className="text-2xl font-bold">Document Summary</h2>
                <p className="text-sm opacity-90 mt-1">
                    {selectedDocument ? `Summary for: ${selectedDocument}` : 'Select a document to summarize'}
                </p>
            </div>

            <div className="p-6">
                {!summary ? (
                    <div className="text-center py-12">
                        <div className="inline-block p-4 rounded-full bg-purple-100 mb-4">
                            <svg className="w-12 h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 mb-6">
                            Generate a comprehensive summary of your document
                        </p>
                        <button
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            onClick={generateSummary}
                            disabled={loading || !selectedDocument}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generating...
                                </span>
                            ) : 'Generate Comprehensive Summary'}
                        </button>
                        {!selectedDocument && (
                            <p className="text-sm text-orange-600 mt-4">Please select a document first</p>
                        )}
                    </div>
                ) : (
                    <div>
                        {/* Summary Content */}
                        <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl border border-purple-100 mb-4">
                            <div className="prose prose-lg max-w-none">
                                {formatSummary(summary)}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 justify-end mt-4">
                            {messageId && (
                                <button
                                    onClick={handleDownloadPdf}
                                    className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2 shadow-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Download PDF
                                </button>
                            )}
                            <button
                                onClick={() => { setSummary(''); setMessageId(null); }}
                                className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
                            >
                                Clear
                            </button>
                            <button
                                className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50"
                                onClick={generateSummary}
                                disabled={loading}
                            >
                                Regenerate Summary
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Summary;
