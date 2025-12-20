// User roles
export type UserRole = 'student' | 'mentor' | 'admin';

// User interface
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  is_approved?: boolean;
}

// Auth response
export interface AuthResponse {
  message: string;
  token?: string;
  user: User;
}

// Course interface
export interface Course {
  id: string;
  title: string;
  description: string;
  mentor_id: string;
  created_at: string;
  totalChapters?: number;
  completedChapters?: number;
  progressPercentage?: number;
  isCompleted?: boolean;
}

// Chapter interface
export interface Chapter {
  id: string;
  course_id: string;
  title: string;
  description: string;
  image_url: string | null;
  video_url: string | null;
  sequence_order: number;
  is_completed?: boolean;
  is_accessible?: boolean;
}

// Student with progress
export interface StudentProgress {
  id: string;
  name: string;
  email: string;
  completedChapters: number;
  totalChapters: number;
  progressPercentage: number;
}

// Certificate
export interface Certificate {
  id: string;
  issued_at: string;
}

// Certificate check response
export interface CertificateCheck {
  isEligible: boolean;
  hasDownloaded: boolean;
  certificate: Certificate | null;
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
}

// Analytics
export interface Analytics {
  totalStudents: number;
  totalMentors: number;
  totalCourses: number;
  totalCertificates: number;
}

// API Error
export interface ApiError {
  error: string;
}
