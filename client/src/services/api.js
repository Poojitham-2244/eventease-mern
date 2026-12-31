import axios from 'axios';

// Create central Axios instance
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: Attach JWT token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eventease_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Extract errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      'An unexpected error occurred. Please try again.';
    return Promise.reject(new Error(message));
  }
);

// Authentication Services
export const authService = {
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (userData) => {
    const res = await api.put('/auth/profile', userData);
    return res.data;
  },
  getAllUsers: async () => {
    const res = await api.get('/auth/users');
    return res.data;
  }
};

// Event Services
export const eventService = {
  getAllEvents: async (params = {}) => {
    const res = await api.get('/events', { params });
    return res.data;
  },
  getEventById: async (id) => {
    const res = await api.get(`/events/${id}`);
    return res.data;
  },
  createEvent: async (eventData) => {
    const res = await api.post('/events', eventData);
    return res.data;
  },
  updateEvent: async (id, eventData) => {
    const res = await api.put(`/events/${id}`, eventData);
    return res.data;
  },
  deleteEvent: async (id) => {
    const res = await api.delete(`/events/${id}`);
    return res.data;
  }
};

// Registration Services
export const registrationService = {
  registerForEvent: async (registrationData) => {
    const res = await api.post('/registrations', registrationData);
    return res.data;
  },
  getMyRegistrations: async () => {
    const res = await api.get('/registrations/my');
    return res.data;
  },
  getAllRegistrations: async () => {
    const res = await api.get('/registrations/all');
    return res.data;
  },
  cancelRegistration: async (id) => {
    const res = await api.delete(`/registrations/${id}`);
    return res.data;
  }
};

// Payment Services
export const paymentService = {
  processPayment: async (paymentData) => {
    const res = await api.post('/payments', paymentData);
    return res.data;
  },
  getAllPayments: async () => {
    const res = await api.get('/payments');
    return res.data;
  },
  getMyPayments: async () => {
    const res = await api.get('/payments/my');
    return res.data;
  }
};

// Stats Service
export const statsService = {
  getStats: async () => {
    const res = await api.get('/stats');
    return res.data;
  }
};

export default api;
