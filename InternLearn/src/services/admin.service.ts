import api from './api';
import type { User, Analytics } from '../types';

export const adminService = {
  // Get all users
  async getAllUsers(): Promise<User[]> {
    const response = await api.get('/users');
    return response.data.users;
  },

  // Approve mentor
  async approveMentor(userId: string): Promise<void> {
    await api.put(`/users/${userId}/approve-mentor`);
  },

  // Delete user
  async deleteUser(userId: string): Promise<void> {
    await api.delete(`/users/${userId}`);
  },

  // Get analytics
  async getAnalytics(): Promise<Analytics> {
    const response = await api.get('/users/analytics');
    return response.data.analytics;
  }
};
