import apiClient from './apiClient';
import type { User, LoginResponse } from '../types/auth';

export const authService = {
  async login(credentials: Record<string, string>): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async register(data: Record<string, string>): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/auth/profile');
    return response.data;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>('/auth/profile', data);
    return response.data;
  },

  async deleteAccount(): Promise<void> {
    await apiClient.delete('/auth/profile');
    localStorage.removeItem('token');
  },

  logout(): void {
    localStorage.removeItem('token');
  }
};
