import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const Chat = ({ userId, selectedDocument, chatHistory = [], onNewMessage }) => {
    const [query, setQuery] = useState('');
    const [currentMessages, setCurrentMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentMessages, chatHistory]);

    const handleSend = async () => {
        if (!query.trim()) return;

        const newMessages = [...currentMessages, { role: 'user', content: query }];
        setCurrentMessages(newMessages);
        setQuery('');
        setLoading(true);

        try {
            const response = await axios.post('/api/chat', {
                query: query,
                filename: selectedDocument  // Pass selected document
            }, getAuthHeader());

            // Handle object response (with messageId) or string fallback
            let botContent = response.data;
            let messageId = null;

            if (typeof response.data === 'object' && response.data.content) {
                botContent = response.data.content;
                messageId = response.data.messageId;
            }

            const botMessage = { role: 'bot', content: botContent, id: messageId };
            setCurrentMessages(prev => [...prev, botMessage]);

            // Notify parent to reload history
            if (onNewMessage) {
                onNewMessage();
            }
        } catch (error) {
            console.error("Chat error:", error);
            setCurrentMessages(prev => [...prev, { role: 'bot', content: "Sorry, I encountered an error." }]);
        } finally {
            setLoading(false);
        }
    };

    const formatTimestamp = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleDownloadPdf = async (id) => {
        if (!id) return;
        try {
            const response = await axios.get(`/api/chat/export/pdf/message/${id}`, {
                ...getAuthHeader(),
                responseType: 'blob'
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `chat-export-${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("PDF Download failed:", error);
            alert("Failed to download PDF. Please try again.");
        }
    };

    return (
        <div className="flex flex-col h-[600px] border rounded-lg shadow-md bg-white">
            <div className="p-4 bg-indigo-600 text-white rounded-t-lg">
                <h2 className="text-xl font-bold">Chat Assistant</h2>
                <p className="text-sm opacity-90">
                    {selectedDocument ? `Discussing: ${selectedDocument}` : 'Ask me anything!'}
                </p>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                {/* Previous Chat History */}
                {Array.isArray(chatHistory) && chatHistory.length > 0 && (
                    <div className="mb-4">
                        <p className="text-center text-xs text-gray-500 mb-4">
                            ━━━━━━ Previous Conversations ━━━━━━
                        </p>
                        {[...chatHistory]
                            .filter(msg => !['SUMMARY', 'QUIZ'].includes(msg.type))
                            .reverse()
                            .map((msg, index) => (
                                <div key={`history-${index}`} className="mb-4">
                                    <div className="text-right mb-2">
                                        <span className="text-xs text-gray-500">
                                            {formatTimestamp(msg.timestamp)}
                                        </span>
                                        <div className="inline-block ml-2 p-3 rounded-lg bg-blue-500 text-white max-w-md">
                                            <p className="whitespace-pre-wrap">{msg.message}</p>
                                        </div>
                                    </div>
                                    <div className="text-left">
                                        <div className="inline-block p-3 rounded-lg bg-gray-200 text-gray-800 max-w-md">
                                            <p className="whitespace-pre-wrap">{msg.response}</p>
                                        </div>
                                        {/* Download Button for History */}
                                        {msg.id && (
                                            <button
                                                onClick={() => handleDownloadPdf(msg.id)}
                                                className="ml-2 text-xs text-indigo-600 hover:text-indigo-800 underline mt-1 block"
                                            >
                                                Download PDF
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        <p className="text-center text-xs text-gray-500 my-4">
                            ━━━━━━ Current Session ━━━━━━
                        </p>
                    </div>
                )}

                {/* Current Session Messages */}
                {currentMessages.map((msg, index) => (
                    <div key={`current-${index}`} className={`mb-4 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                        <div className={`inline-block p-3 rounded-lg max-w-md ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        {msg.role === 'bot' && msg.id && (
                            <button
                                onClick={() => handleDownloadPdf(msg.id)}
                                className="ml-1 text-xs text-indigo-600 hover:text-indigo-800 underline mt-1 block"
                            >
                                Download PDF
                            </button>
                        )}
                    </div>
                ))}

                {loading && (
                    <div className="text-left">
                        <div className="inline-block p-3 rounded-lg bg-gray-200 text-gray-600 animate-pulse">
                            <p className="italic">✨ Thinking...</p>
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t bg-white rounded-b-lg">
                <div className="flex gap-2">
                    <input
                        type="text"
                        className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={selectedDocument ? "Ask about this document..." : "Ask a question..."}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button
                        className="px-6 py-3 font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition disabled:bg-gray-400"
                        onClick={handleSend}
                        disabled={loading}
                    >
                        {loading ? '⏳' : '📤'} Send
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chat;
