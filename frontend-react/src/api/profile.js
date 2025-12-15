import axios from 'axios';

const API_BASE = '/api/profile';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const getProfile = async () => {
    const response = await axios.get(API_BASE, getAuthHeader());
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await axios.put(API_BASE, profileData, getAuthHeader());
    return response.data;
};

export const clearProfileField = async (fieldName) => {
    const response = await axios.delete(`${API_BASE}/field/${fieldName}`, getAuthHeader());
    return response.data;
};
