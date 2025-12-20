import api from './api';
import type { Course } from '../types';

interface ProgressResponse {
  message: string;
  progress: {
    completedChapters: number;
    totalChapters: number;
    percentage: number;
  };
}

export const progressService = {
  // Complete a chapter
  async completeChapter(chapterId: string): Promise<ProgressResponse> {
    const response = await api.post(`/progress/${chapterId}/complete`);
    return response.data;
  },

  // Get my progress across all courses
  async getMyProgress(): Promise<Course[]> {
    const response = await api.get('/progress/my');
    return response.data.courses;
  }
};
