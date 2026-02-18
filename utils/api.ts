import axios from 'axios';
import { storage } from './storage';
import { DUMMY_DOCTORS, USE_DUMMY_DATA } from './dummyData';

// Update this with your backend URL
const API_BASE_URL = 'http://192.168.1.100:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  sendOtp: (email: string) => api.post('/user/auth/send-otp', { email }),
  verifyOtp: (email: string, otp: string) => api.post('/user/auth/verify-otp', { email, otp }),
  setCredentials: (data: { email: string; username: string; password: string; fullName: string; phone: string }) => 
    api.post('/user/auth/set-credentials', data),
  login: (username: string, password: string) => api.post('/user/auth/login', { username, password }),
};

// Doctor APIs
export const doctorAPI = {
  getAllDoctors: async () => {
    // Return dummy data if enabled
    if (USE_DUMMY_DATA) {
      return Promise.resolve({ data: DUMMY_DOCTORS });
    }
    return api.get('/doctors/all');
  },
  getDoctorById: async (id: string) => {
    // Return dummy data if enabled
    if (USE_DUMMY_DATA) {
      const doctor = DUMMY_DOCTORS.find(d => d._id === id);
      if (doctor) {
        return Promise.resolve({ data: doctor });
      }
      return Promise.reject(new Error('Doctor not found'));
    }
    return api.get(`/doctors/${id}`);
  },
};

// Appointment APIs
export const appointmentAPI = {
  bookAppointment: async (data: { doctorId: string; appointmentDate: string; slotTime: string }) => {
    // In dummy mode, simulate booking
    if (USE_DUMMY_DATA) {
      return Promise.resolve({ 
        data: { 
          message: 'Appointment booked successfully (Dummy Mode)',
          appointment: {
            _id: 'app-' + Date.now(),
            ...data,
            status: 'pending'
          }
        } 
      });
    }
    return api.post('/appointments/book', data);
  },
  getUserAppointments: async () => {
    // In dummy mode, return empty array
    if (USE_DUMMY_DATA) {
      return Promise.resolve({ data: [] });
    }
    return api.get('/appointments/user');
  },
};

export default api;
