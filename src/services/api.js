import axios from 'axios';
import { config } from '../config/env.js';

const api = axios.create({
    baseURL: config.API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getProfile: () => api.get('/auth/profile'),
    refreshToken: () => api.post('/auth/refresh'),
};

// Transaction APIs
export const transactionAPI = {
    getAllTransactions: (params) => api.get('/transactions', { params }),
    getTransactionsBySchool: (schoolId, params) =>
        api.get(`/transactions/school/${schoolId}`, { params }),
    getTransactionStatus: (customOrderId) =>
        api.get(`/transaction-status/${customOrderId}`),
    exportTransactions: (params) =>
        api.get('/export/transactions', { params, responseType: 'blob' }),
    getStats: (params) => api.get('/export/stats', { params }),
};

// Payment APIs
export const paymentAPI = {
    createPayment: (paymentData) => api.post('/payments/create-payment', paymentData),
    checkPaymentStatus: (params) => api.get('/payments/status', { params }),
};

// Order APIs
export const orderAPI = {
    createOrder: (orderData) => api.post('/orders', orderData),
    getAllOrders: (params) => api.get('/orders', { params }),
    getOrderById: (orderId) => api.get(`/orders/${orderId}`),
};

// Seeder APIs
export const seederAPI = {
    seedDatabase: () => api.post('/seeder/seed'),
    getStats: () => api.get('/seeder/stats'),
    clearDatabase: () => api.delete('/seeder/clear'),
};

export default api;
