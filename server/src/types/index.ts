// User roles
export type UserRole = 'student' | 'mentor' | 'admin';

// User interface
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  is_approved: boolean;
  created_at: string;
}

// Course interface
export interface Course {
  id: string;
  title: string;
  description: string;
  mentor_id: string;
  created_at: string;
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
  created_at: string;
}

// Course Assignment interface
export interface CourseAssignment {
  id: string;
  course_id: string;
  student_id: string;
  assigned_at: string;
}

// Progress interface
export interface Progress {
  id: string;
  student_id: string;
  chapter_id: string;
  course_id: string;
  completed_at: string;
}

// Certificate interface
export interface Certificate {
  id: string;
  student_id: string;
  course_id: string;
  issued_at: string;
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  role: UserRole;
}

// Express Request with user
import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
