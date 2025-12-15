import axios from 'axios';

// Add a response interceptor
axios.interceptors.response.use(
    (response) => {
        // Any status code within 2xx triggers this
        return response;
    },
    (error) => {
        // Log all errors for debugging
        console.error('API Error:', error.response?.status, error.config?.url);

        // Only redirect on 401 (Unauthorized) - means token is invalid/expired
        // 403 (Forbidden) might mean other things, so don't redirect
        if (error.response && error.response.status === 401) {
            console.warn('Token expired or invalid. Redirecting to login...');
            localStorage.removeItem('token');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default axios;

