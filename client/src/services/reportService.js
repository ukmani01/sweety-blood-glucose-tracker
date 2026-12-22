import { api } from './api.js';

export const reportService = {
  async getDaily(date) {
    const { data } = await api.get('/reports/daily', { params: { date } });
    return data.data.report;
  },

  async getMonthToDate(date) {
    const { data } = await api.get('/reports/month-to-date', { params: { date } });
    return data.data.report;
  },

  async getMonthly(date) {
    const { data } = await api.get('/reports/monthly', { params: { date } });
    return data.data.report;
  },
};
