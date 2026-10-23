import api from './api';

export const sendOTP = async (phone) => {
  const response = await api.post('/auth/send-otp', { phone });
  return response.data;
};

export const verifyOTP = async ({ phone, otp, name }) => {
  const response = await api.post('/auth/verify-otp', { phone, otp, name });
  if (response.data.token) {
    localStorage.setItem('maya_token', response.data.token);
    localStorage.setItem('maya_user', JSON.stringify(response.data.user));
    localStorage.setItem('maya_role', 'user');
  }
  return response.data;
};

export const adminLogin = async ({ email, password }) => {
  const response = await api.post('/auth/admin-login', { email, password });
  if (response.data.token) {
    localStorage.setItem('maya_token', response.data.token);
    localStorage.setItem('maya_admin', JSON.stringify(response.data.admin));
    localStorage.setItem('maya_role', response.data.admin.role);
  }
  return response.data;
};

export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('maya_token');
  localStorage.removeItem('maya_user');
  localStorage.removeItem('maya_admin');
  localStorage.removeItem('maya_role');
};

