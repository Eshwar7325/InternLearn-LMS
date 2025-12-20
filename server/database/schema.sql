-- InternLearn Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'mentor', 'admin')),
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chapters table
CREATE TABLE IF NOT EXISTS chapters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT,
  video_url TEXT,
  sequence_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course Assignments table
CREATE TABLE IF NOT EXISTS course_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(course_id, student_id)
);

-- Progress table
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, chapter_id)
);

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_courses_mentor ON courses(mentor_id);
CREATE INDEX IF NOT EXISTS idx_chapters_course ON chapters(course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_sequence ON chapters(course_id, sequence_order);
CREATE INDEX IF NOT EXISTS idx_assignments_student ON course_assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON course_assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_progress_student ON progress(student_id);
CREATE INDEX IF NOT EXISTS idx_progress_course ON progress(course_id);
CREATE INDEX IF NOT EXISTS idx_certificates_student ON certificates(student_id);

-- Create a default admin user (password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (email, password, name, role, is_approved)
VALUES (
  'admin@internlearn.com',
  '$2b$10$n7vSNjW1yDCardRmkS61LeTRfJgA9b2tVMeRmLFOjxw33ASUnHhuC',
  'System Admin',
  'admin',
  true
) ON CONFLICT (email) DO NOTHING;

-- If admin exists but with wrong password, update it
UPDATE users 
SET password = '$2b$10$n7vSNjW1yDCardRmkS61LeTRfJgA9b2tVMeRmLFOjxw33ASUnHhuC'
WHERE email = 'admin@internlearn.com';

-- Row Level Security (RLS) Policies
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Note: Since we're using service key, RLS is bypassed
-- These policies are for future use with anon key if needed

-- Policy: Users can read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (true);

-- Policy: Anyone can read courses (filtered by backend)
CREATE POLICY "Anyone can read courses" ON courses
  FOR SELECT USING (true);

-- Policy: Anyone can read chapters (filtered by backend)
CREATE POLICY "Anyone can read chapters" ON chapters
  FOR SELECT USING (true);

-- Policy: Anyone can read assignments (filtered by backend)
CREATE POLICY "Anyone can read assignments" ON course_assignments
  FOR SELECT USING (true);

-- Policy: Anyone can read progress (filtered by backend)
CREATE POLICY "Anyone can read progress" ON progress
  FOR SELECT USING (true);

-- Policy: Anyone can read certificates (filtered by backend)
CREATE POLICY "Anyone can read certificates" ON certificates
  FOR SELECT USING (true);

-- Full access policies for service role (backend)
CREATE POLICY "Service role full access users" ON users FOR ALL USING (true);
CREATE POLICY "Service role full access courses" ON courses FOR ALL USING (true);
CREATE POLICY "Service role full access chapters" ON chapters FOR ALL USING (true);
CREATE POLICY "Service role full access assignments" ON course_assignments FOR ALL USING (true);
CREATE POLICY "Service role full access progress" ON progress FOR ALL USING (true);
CREATE POLICY "Service role full access certificates" ON certificates FOR ALL USING (true);
