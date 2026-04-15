import axios from 'axios';
import { useStore } from '../store';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', // Laravel API URL
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add a request interceptor to attach the Sanctum token
api.interceptors.request.use(
    (config) => {
        // Retrieve token from Zustand store
        const token = useStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle 401 Unauthorized globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            useStore.getState().logout();
        }
        return Promise.reject(error);
    }
);

export default api;
