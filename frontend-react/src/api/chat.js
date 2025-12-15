import axios from 'axios';

const API_URL = '/api';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const chat = async (query) => {
    const response = await axios.post(`${API_URL}/chat`, { query }, getAuthHeader());
    return response.data;
};

export const summarize = async () => {
    const response = await axios.post(`${API_URL}/summarize`, {}, getAuthHeader());
    return response.data;
};

export const quiz = async () => {
    const response = await axios.post(`${API_URL}/quiz`, {}, getAuthHeader());
    return response.data;
};
