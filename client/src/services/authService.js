import api from './api';

export const register = async (data) => (await api.post('/auth/register', data)).data;
export const login = async (data) => (await api.post('/auth/login', data)).data;
export const me = async () => (await api.get('/auth/me')).data;
