import axios from 'axios';

const API_URL = '/api/files';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_URL}/upload`, formData, {
        ...getAuthHeader(),
        headers: {
            ...getAuthHeader().headers,
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const getFiles = async () => {
    const response = await axios.get(API_URL, getAuthHeader());
    return response.data;
};
