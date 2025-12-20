import api from './api';
import type { AuthResponse, User, UserRole } from '../types';

export const authService = {
  // Register new user
  async register(email: string, password: string, name: string, role: UserRole = 'student'): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', { email, password, name, role });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Login
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    localStorage.setItem('token', response.data.token!);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data;
  },

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  // Check if authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  // Get token
  getToken(): string | null {
    return localStorage.getItem('token');
  }
};
