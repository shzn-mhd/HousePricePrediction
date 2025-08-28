import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000'; // Your Django backend URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/login/', credentials),
  signup: (userData) => api.post('/signup/', userData),
  logout: () => api.post('/logout/'),
};

export const houseAPI = {
  getHouses: () => api.get('/houses/'),
  getHouse: (id) => api.get(`/houses/${id}/`),
  createHouse: (houseData) => api.post('/new_house/', houseData),
  updateHouse: (id, houseData) => api.put(`/houses/${id}/`, houseData),
  deleteHouse: (id) => api.delete(`/houses/${id}/`),
  predictPrice: (features) => api.post('/predict-price/', features),
};

export const bookingAPI = {
  getBookings: () => api.get('/bookings/'),
  createBooking: (bookingData) => api.post('/booking/', bookingData),
  deleteBooking: (id) => api.delete(`/delete_booking/${id}/`),
};

export default api;