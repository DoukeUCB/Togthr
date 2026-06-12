import apiClient from './apiClient';
import type { User } from '../types/auth';
import type { Post } from '../types/post';

export interface ReportItem {
  id: string;
  postId: string;
  post: Post;
  reportedBy: string;
  reason: string;
  createdAt: string;
}

export const userService = {
  async getUserProfile(userId: string): Promise<User> {
    const response = await apiClient.get<User>(`/users/${userId}`);
    return response.data;
  },

  async getAllUsers(): Promise<User[]> {
    const response = await apiClient.get<User[]>('/admin/users');
    return response.data;
  },

  async suspendUser(userId: string): Promise<User> {
    const response = await apiClient.post<User>(`/admin/users/${userId}/suspend`);
    return response.data;
  },

  async unsuspendUser(userId: string): Promise<User> {
    const response = await apiClient.post<User>(`/admin/users/${userId}/unsuspend`);
    return response.data;
  },

  async getReportedPosts(): Promise<Post[]> {
    const response = await apiClient.get<Post[]>('/admin/reports/posts');
    return response.data;
  },

  async deleteReportedPost(postId: string): Promise<void> {
    await apiClient.delete(`/admin/posts/${postId}`);
  }
};
