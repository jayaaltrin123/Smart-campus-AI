import axios from 'axios';
import React, { useState, useEffect } from 'react';
import Chat from './Chat';
import Summary from './Summary';
import Quiz from './Quiz';
import Upload from './Upload';
import DocumentList from './DocumentList';
import Profile from './Profile';
import { getChatHistory, clearChatHistory } from '../api/chatHistory';

function Dashboard({ user, setUser }) {
    const [activeTab, setActiveTab] = useState('chat');
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [showClearConfirm, setShowClearConfirm] = useState(false);

    // Load chat history on mount
    useEffect(() => {
        if (user) {
            loadChatHistory();
        }
    }, [user]);

    const loadChatHistory = async () => {
        try {
            const history = await getChatHistory();
            setChatHistory(history);
        } catch (error) {
            console.error('Failed to load chat history:', error);
        }
    };

    // Force refresh documents - will trigger DocumentList re-fetch
    const forceRefreshDocs = () => {
        // DocumentList will auto-refresh via its useEffect, we just need to trigger a key change
        setSelectedDocument(null);
    };

    const handleClearHistory = async () => {
        try {
            await clearChatHistory();
            setChatHistory([]);
            setShowClearConfirm(false);
            alert('Chat history cleared successfully!');
        } catch (error) {
            console.error('Failed to clear history:', error);
            alert('Failed to clear chat history');
        }
    };

    const handleExportPdf = async () => {
        try {
            // Use backend export to ensure same format as single-message download
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/chat/export/pdf', {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob'
            });

            // Create blob link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'smart_campus_history.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to export PDF:', error);
            alert('Failed to export PDF. Please try again.');
        }
    };

    const handleNewChat = () => {
        // Clear selected document and reload history
        setSelectedDocument(null);
        // Reload chat history to show previous conversations
        loadChatHistory();
        // Note: Current session messages are managed by Chat component state
    };

    const tabs = [
        { id: 'chat', label: 'Chat' },
        { id: 'summary', label: 'Summary' },
        { id: 'quiz', label: 'Quiz' },
        { id: 'profile', label: 'Profile' }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <nav className="bg-white shadow-sm p-4 mb-6">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">🎓 Smart Campus AI</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600">Welcome, User {user.id}</span>
                        <button
                            onClick={() => setUser(null)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Tabs */}
            <div className="max-w-7xl mx-auto px-4 mb-6">
                <div className="bg-white rounded-lg shadow-sm p-2 flex gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 py-3 px-4 rounded-lg font-medium transition ${activeTab === tab.id
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4">
                {/* Chat Tab */}
                {activeTab === 'chat' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Sidebar */}
                        <div className="md:col-span-1 space-y-4">
                            <Upload userId={user.id} onUploadSuccess={forceRefreshDocs} />
                            <DocumentList
                                userId={user.id}
                                selectedDocument={selectedDocument}
                                onSelectDocument={setSelectedDocument}
                            />

                            {/* Action Buttons */}
                            <div className="bg-white p-4 rounded-lg shadow-sm space-y-2">
                                <button
                                    onClick={handleNewChat}
                                    className="w-full py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                                >
                                    ➕ New Chat
                                </button>
                                <button
                                    onClick={() => setShowClearConfirm(true)}
                                    className="w-full py-2 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                                >
                                    🗑️ Clear History
                                </button>
                                <button
                                    onClick={handleExportPdf}
                                    className="w-full py-2 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition"
                                >
                                    📄 Export PDF
                                </button>
                            </div>

                            {/* Chat Stats */}
                            {chatHistory.length > 0 && (
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-700">
                                        <strong>{chatHistory.length}</strong> messages saved
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Main Chat Area */}
                        <div className="md:col-span-2">
                            <Chat
                                key={selectedDocument || 'default'} // Force remount when document changes
                                userId={user.id}
                                selectedDocument={selectedDocument}
                                chatHistory={chatHistory}
                                onNewMessage={loadChatHistory}
                            />
                        </div>
                    </div>
                )}

                {/* Summary Tab */}
                {activeTab === 'summary' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1 space-y-4">
                            <Upload userId={user.id} onUploadSuccess={forceRefreshDocs} />
                            <DocumentList
                                userId={user.id}
                                selectedDocument={selectedDocument}
                                onSelectDocument={setSelectedDocument}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Summary userId={user.id} selectedDocument={selectedDocument} />
                        </div>
                    </div>
                )}

                {/* Quiz Tab */}
                {activeTab === 'quiz' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1 space-y-4">
                            <Upload userId={user.id} onUploadSuccess={forceRefreshDocs} />
                            <DocumentList
                                userId={user.id}
                                selectedDocument={selectedDocument}
                                onSelectDocument={setSelectedDocument}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Quiz userId={user.id} selectedDocument={selectedDocument} />
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <Profile userId={user.id} />
                )}
            </div>

            {/* Clear Confirmation Modal */}
            {showClearConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-xl max-w-md">
                        <h3 className="text-xl font-bold mb-4">⚠️ Clear Chat History?</h3>
                        <p className="text-gray-700 mb-6">
                            This will permanently delete all your chat messages, summaries, and quizzes. This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowClearConfirm(false)}
                                className="flex-1 py-2 px-4 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleClearHistory}
                                className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                            >
                                Delete All
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
