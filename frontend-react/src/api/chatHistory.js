import axios from 'axios';

const API_BASE = '';  // Proxied through Vite

/**
 * Get all chat history for current user
 */
export const getChatHistory = async () => {
    const response = await axios.get(`${API_BASE}/api/chat/history`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });
    return response.data;
};

/**
 * Get chat history for a specific file
 */
export const getChatHistoryByFile = async (filename) => {
    const response = await axios.get(`${API_BASE}/api/chat/history/${filename}`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });
    return response.data;
};

/**
 * Clear all chat history
 */
export const clearChatHistory = async () => {
    const response = await axios.delete(`${API_BASE}/api/chat/history`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });
    return response.data;
};

/**
 * Export chat history as PDF
 */
export const exportChatPdf = async () => {
    const response = await axios.get(`${API_BASE}/api/chat/export/pdf`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        responseType: 'blob'  // Important for binary data
    });

    // Create download link with correct content type
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'chat-history.pdf');
    document.body.appendChild(link);
    link.click();

    // Cleanup
    setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, 100);
};

/**
 * Get all chat sessions
 */
export const getChatSessions = async () => {
    const response = await axios.get(`${API_BASE}/api/chat/sessions`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });
    return response.data;
};

/**
 * Create a new chat session
 */
export const createChatSession = async (title) => {
    const response = await axios.post(`${API_BASE}/api/chat/sessions`,
        { title },
        {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        }
    );
    return response.data;
};
