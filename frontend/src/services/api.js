import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const signupUser = async (userData) => {
  try {
    const response = await api.post('/users/signup', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Signup failed' };
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/users/login', credentials);
    return response.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || 'Login failed. Please try again.'
    };
  }
};

export const logoutUser = async () => {
  try {
    await api.post('/users/logout');
  } catch (error) {
    throw error.response?.data || { message: 'Logout failed' };
  }
};

export const checkAuth = async () => {
  try {
    const response = await api.get('/users/check-auth');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Auth check failed' };
  }
};

export const askStoreAI = async (question) => {
  try {
    const response = await api.post('/ai/ask', { question });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get AI response' };
  }
};

export const verifyMfa = async (payload) => {
  try {
    const response = await api.post('/users/verify-mfa', payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'MFA verification failed' };
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/users/forgot-password', { email });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send reset code' };
  }
};

export const resetPassword = async (payload) => {
  try {
    const response = await api.post('/users/reset-password', payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Password reset failed' };
  }
};

export const toggleMfa = async () => {
  try {
    const response = await api.post('/users/toggle-mfa');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to toggle MFA' };
  }
};