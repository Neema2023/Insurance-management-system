import axios from 'axios';

const API_URL = 'http://localhost:5000/api'; // backend URL yawe

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// add token if user is logged in
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token'); // cyangwa Vuex/Pinia store
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
});

export default api;