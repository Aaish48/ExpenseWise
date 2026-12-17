import api, { cleanParams } from './api';

export const list = async (params) => (await api.get('/transactions', { params: cleanParams(params) })).data;
export const create = async (data) => (await api.post('/transactions', data)).data;
export const update = async (id, data) => (await api.put(`/transactions/${id}`, data)).data;
export const remove = async (id) => (await api.delete(`/transactions/${id}`)).data;
