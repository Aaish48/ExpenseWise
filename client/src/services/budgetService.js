import api from './api';

export const list = async (params) => (await api.get('/budgets', { params })).data;
export const create = async (data) => (await api.post('/budgets', data)).data;
export const update = async (id, data) => (await api.put(`/budgets/${id}`, data)).data;
export const remove = async (id) => (await api.delete(`/budgets/${id}`)).data;
