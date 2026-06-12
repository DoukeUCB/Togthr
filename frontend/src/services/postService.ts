import apiClient from './apiClient';
import type { Post } from '../types/post';

export const postService = {
  async getAllPosts(): Promise<Post[]> {
    const response = await apiClient.get<Post[]>('/posts');
    return response.data;
  },

  async getUserPosts(userId: string): Promise<Post[]> {
    const response = await apiClient.get<Post[]>(`/posts/user/${userId}`);
    return response.data;
  },

  async getPostById(id: string): Promise<Post> {
    const response = await apiClient.get<Post>(`/posts/${id}`);
    return response.data;
  },

  async createPost(postData: Partial<Post>): Promise<Post> {
    const response = await apiClient.post<Post>('/posts', postData);
    return response.data;
  },

  async updatePost(id: string, postData: Partial<Post>): Promise<Post> {
    const response = await apiClient.put<Post>(`/posts/${id}`, postData);
    return response.data;
  },

  async deletePost(id: string): Promise<void> {
    await apiClient.delete(`/posts/${id}`);
  },

  async toggleLike(id: string): Promise<Post> {
    const response = await apiClient.post<Post>(`/posts/${id}/like`);
    return response.data;
  },

  async reportPost(id: string, reason: string): Promise<Post> {
    const response = await apiClient.post<Post>(`/posts/${id}/report`, { reason });
    return response.data;
  }
};
