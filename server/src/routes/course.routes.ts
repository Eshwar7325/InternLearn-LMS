import { Router, Response } from 'express';
import { supabase } from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Create course (Mentor only)
router.post('/', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = req.body;
    const mentorId = req.user?.userId;

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const { data: course, error } = await supabase
      .from('courses')
      .insert({
        title,
        description,
        mentor_id: mentorId
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to create course' });
    }

    return res.status(201).json({ message: 'Course created successfully', course });
  } catch (error) {
    console.error('Create course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get mentor's courses (Mentor only)
router.get('/my', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const mentorId = req.user?.userId;

    const { data: courses, error } = await supabase
      .from('courses')
      .select('*')
      .eq('mentor_id', mentorId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch courses' });
    }

    return res.json({ courses });
  } catch (error) {
    console.error('Get courses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get assigned courses (Student only)
router.get('/assigned', authenticate, authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user?.userId;

    // Get course IDs assigned to this student
    const { data: assignments, error: assignError } = await supabase
      .from('course_assignments')
      .select('course_id')
      .eq('student_id', studentId);

    if (assignError) {
      return res.status(500).json({ error: 'Failed to fetch assignments' });
    }

    if (!assignments || assignments.length === 0) {
      return res.json({ courses: [] });
    }

    const courseIds = assignments.map((a: { course_id: string }) => a.course_id);

    // Get course details
    const { data: courses, error: courseError } = await supabase
      .from('courses')
      .select('*')
      .in('id', courseIds);

    if (courseError) {
      return res.status(500).json({ error: 'Failed to fetch courses' });
    }

    return res.json({ courses });
  } catch (error) {
    console.error('Get assigned courses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update course (Mentor only - own courses)
router.put('/:id', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const mentorId = req.user?.userId;

    // Check if course belongs to this mentor
    const { data: course, error: findError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', id)
      .single();

    if (findError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only edit your own courses' });
    }

    const { data: updatedCourse, error } = await supabase
      .from('courses')
      .update({ title, description })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update course' });
    }

    return res.json({ message: 'Course updated successfully', course: updatedCourse });
  } catch (error) {
    console.error('Update course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete course (Mentor only - own courses)
router.delete('/:id', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const mentorId = req.user?.userId;

    // Check if course belongs to this mentor
    const { data: course, error: findError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', id)
      .single();

    if (findError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only delete your own courses' });
    }

    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: 'Failed to delete course' });
    }

    return res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Assign course to students (Mentor only)
router.post('/:id/assign', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { studentIds } = req.body;
    const mentorId = req.user?.userId;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ error: 'Student IDs are required' });
    }

    // Check if course belongs to this mentor
    const { data: course, error: findError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', id)
      .single();

    if (findError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only assign your own courses' });
    }

    // Verify all students exist
    const { data: students } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'student')
      .in('id', studentIds);

    if (!students || students.length !== studentIds.length) {
      return res.status(400).json({ error: 'Some student IDs are invalid' });
    }

    // Create assignments (ignore duplicates)
    const assignments = studentIds.map(studentId => ({
      course_id: id,
      student_id: studentId
    }));

    const { error } = await supabase
      .from('course_assignments')
      .upsert(assignments, { onConflict: 'course_id,student_id' });

    if (error) {
      return res.status(500).json({ error: 'Failed to assign course' });
    }

    return res.json({ message: 'Course assigned successfully' });
  } catch (error) {
    console.error('Assign course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get students assigned to a course (Mentor only)
router.get('/:id/students', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const mentorId = req.user?.userId;

    // Check if course belongs to this mentor
    const { data: course, error: findError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', id)
      .single();

    if (findError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only view your own courses' });
    }

    // Get assigned students
    const { data: assignments } = await supabase
      .from('course_assignments')
      .select('student_id')
      .eq('course_id', id);

    if (!assignments || assignments.length === 0) {
      return res.json({ students: [] });
    }

    const studentIds = assignments.map((a: { student_id: string }) => a.student_id);

    // Get student details with progress
    const { data: students } = await supabase
      .from('users')
      .select('id, name, email')
      .in('id', studentIds);

    // Get chapter count for percentage calculation
    const { data: chapters } = await supabase
      .from('chapters')
      .select('id')
      .eq('course_id', id);

    const totalChapters = chapters?.length || 0;

    // Get progress for each student
    const studentsWithProgress = await Promise.all(
      (students || []).map(async (student: { id: string; name: string; email: string }) => {
        const { data: progress } = await supabase
          .from('progress')
          .select('id')
          .eq('student_id', student.id)
          .eq('course_id', id);

        const completedChapters = progress?.length || 0;
        const percentage = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

        return {
          ...student,
          completedChapters,
          totalChapters,
          progressPercentage: percentage
        };
      })
    );

    return res.json({ students: studentsWithProgress });
  } catch (error) {
    console.error('Get course students error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
