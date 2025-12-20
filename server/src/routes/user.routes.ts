import { Router, Response } from 'express';
import { supabase } from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Get all users (Admin only)
router.get('/', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, name, role, is_approved, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    return res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve mentor (Admin only)
router.put('/:id/approve-mentor', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user exists and is a mentor
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('id, role, is_approved')
      .eq('id', id)
      .single();

    if (findError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role !== 'mentor') {
      return res.status(400).json({ error: 'User is not a mentor' });
    }

    if (user.is_approved) {
      return res.status(400).json({ error: 'Mentor is already approved' });
    }

    // Approve mentor
    const { error: updateError } = await supabase
      .from('users')
      .update({ is_approved: true })
      .eq('id', id);

    if (updateError) {
      return res.status(500).json({ error: 'Failed to approve mentor' });
    }

    return res.json({ message: 'Mentor approved successfully' });
  } catch (error) {
    console.error('Approve mentor error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Cannot delete yourself
    if (req.user?.userId === id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: 'Failed to delete user' });
    }

    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all students (Mentor only - for course assignment)
router.get('/students', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { data: students, error } = await supabase
      .from('users')
      .select('id, email, name, created_at')
      .eq('role', 'student')
      .order('name', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch students' });
    }

    return res.json({ students });
  } catch (error) {
    console.error('Get students error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get analytics (Admin only)
router.get('/analytics', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    // Get user counts by role
    const { data: users } = await supabase.from('users').select('role');
    const { data: courses } = await supabase.from('courses').select('id');
    const { data: certificates } = await supabase.from('certificates').select('id');

    const studentCount = users?.filter((u: { role: string }) => u.role === 'student').length || 0;
    const mentorCount = users?.filter((u: { role: string }) => u.role === 'mentor').length || 0;
    const courseCount = courses?.length || 0;
    const certificateCount = certificates?.length || 0;

    return res.json({
      analytics: {
        totalStudents: studentCount,
        totalMentors: mentorCount,
        totalCourses: courseCount,
        totalCertificates: certificateCount
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
