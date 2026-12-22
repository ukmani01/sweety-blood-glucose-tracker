import { api } from './api.js';

export const readingService = {
  async list(params = {}) {
    // Drop blank query params so backend defaults apply cleanly
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, val]) => val !== undefined && val !== null && val !== '')
    );
    const { data } = await api.get('/readings', { params: cleanParams });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/readings/${id}`);
    return data.data.reading;
  },

  async create(payload) {
    const { data } = await api.post('/readings', payload);
    return data.data.reading;
  },

  async update(id, payload) {
    const { data } = await api.put(`/readings/${id}`, payload);
    return data.data.reading;
  },

  async remove(id) {
    const { data } = await api.delete(`/readings/${id}`);
    return data.data;
  },
};
