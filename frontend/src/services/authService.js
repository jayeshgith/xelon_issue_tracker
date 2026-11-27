import api from './api.js';

export const register = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
};

export const login = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data.data;
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data.data.user;
};

export const forgotPassword = async (payload) => {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data;
};

export const resetPassword = async (payload) => {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
};

export const requestReactivation = async (payload) => {
  const { data } = await api.post('/auth/reactivation-request', payload);
  return data;
};

export const updateProfile = async (payload) => {
  const { data } = await api.put('/auth/profile', payload);
  return data.data.user;
};

export const changePassword = async (payload) => {
  const { data } = await api.put('/auth/change-password', payload);
  return data;
};
