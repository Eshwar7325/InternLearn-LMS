import api from './api';
import type { Course, Chapter, StudentProgress } from '../types';

export const courseService = {
  // Mentor: Create course
  async createCourse(title: string, description: string): Promise<Course> {
    const response = await api.post('/courses', { title, description });
    return response.data.course;
  },

  // Mentor: Get my courses
  async getMyCourses(): Promise<Course[]> {
    const response = await api.get('/courses/my');
    return response.data.courses;
  },

  // Student: Get assigned courses
  async getAssignedCourses(): Promise<Course[]> {
    const response = await api.get('/courses/assigned');
    return response.data.courses;
  },

  // Mentor: Update course
  async updateCourse(courseId: string, title: string, description: string): Promise<Course> {
    const response = await api.put(`/courses/${courseId}`, { title, description });
    return response.data.course;
  },

  // Mentor: Delete course
  async deleteCourse(courseId: string): Promise<void> {
    await api.delete(`/courses/${courseId}`);
  },

  // Mentor: Assign course to students
  async assignCourse(courseId: string, studentIds: string[]): Promise<void> {
    await api.post(`/courses/${courseId}/assign`, { studentIds });
  },

  // Mentor: Get students enrolled in course
  async getCourseStudents(courseId: string): Promise<StudentProgress[]> {
    const response = await api.get(`/courses/${courseId}/students`);
    return response.data.students;
  },

  // Mentor: Get all students for assignment
  async getAllStudents(): Promise<{ id: string; name: string; email: string }[]> {
    const response = await api.get('/users/students');
    return response.data.students;
  },

  // Get chapters for a course
  async getChapters(courseId: string): Promise<Chapter[]> {
    const response = await api.get(`/courses/${courseId}/chapters`);
    return response.data.chapters;
  },

  // Mentor: Add chapter
  async addChapter(courseId: string, chapter: { title: string; description: string; image_url?: string; video_url?: string }): Promise<Chapter> {
    const response = await api.post(`/courses/${courseId}/chapters`, chapter);
    return response.data.chapter;
  },

  // Mentor: Update chapter
  async updateChapter(courseId: string, chapterId: string, chapter: { title: string; description: string; image_url?: string; video_url?: string }): Promise<Chapter> {
    const response = await api.put(`/courses/${courseId}/chapters/${chapterId}`, chapter);
    return response.data.chapter;
  },

  // Mentor: Delete chapter
  async deleteChapter(courseId: string, chapterId: string): Promise<void> {
    await api.delete(`/courses/${courseId}/chapters/${chapterId}`);
  }
};
