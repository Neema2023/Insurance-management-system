// utils/axios.js
import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
})

// Optional: attach token dynamically
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token') // cyangwa cookie
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default api