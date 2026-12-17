import api from './api';

export const getSummary = async (params) => (await api.get('/dashboard/summary', { params })).data;
export const getMonthly = async (params) => (await api.get('/dashboard/monthly', { params })).data;
export const getCategories = async (params) => (await api.get('/dashboard/categories', { params })).data;
export const getRecent = async () => (await api.get('/dashboard/recent-transactions')).data;
