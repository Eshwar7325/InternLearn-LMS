import { Router, Response } from 'express';
import { supabase } from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Add chapter to course (Mentor only)
router.post('/:courseId/chapters', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const { title, description, image_url, video_url } = req.body;
    const mentorId = req.user?.userId;

    if (!title) {
      return res.status(400).json({ error: 'Chapter title is required' });
    }

    // Check if course belongs to this mentor
    const { data: course, error: findError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', courseId)
      .single();

    if (findError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only add chapters to your own courses' });
    }

    // Get current max sequence order
    const { data: existingChapters } = await supabase
      .from('chapters')
      .select('sequence_order')
      .eq('course_id', courseId)
      .order('sequence_order', { ascending: false })
      .limit(1);

    const nextOrder = existingChapters && existingChapters.length > 0 
      ? existingChapters[0].sequence_order + 1 
      : 1;

    // Create chapter
    const { data: chapter, error } = await supabase
      .from('chapters')
      .insert({
        course_id: courseId,
        title,
        description: description || '',
        image_url: image_url || null,
        video_url: video_url || null,
        sequence_order: nextOrder
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to create chapter' });
    }

    return res.status(201).json({ message: 'Chapter added successfully', chapter });
  } catch (error) {
    console.error('Create chapter error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get chapters for a course (Mentor or assigned Student)
router.get('/:courseId/chapters', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    // Check course access
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', courseId)
      .single();

    if (courseError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Mentors can view their own course chapters
    if (userRole === 'mentor') {
      if (course.mentor_id !== userId) {
        return res.status(403).json({ error: 'Forbidden - You can only view your own courses' });
      }
    }

    // Students must be assigned to the course
    if (userRole === 'student') {
      const { data: assignment } = await supabase
        .from('course_assignments')
        .select('id')
        .eq('course_id', courseId)
        .eq('student_id', userId)
        .single();

      if (!assignment) {
        return res.status(403).json({ error: 'Forbidden - You are not enrolled in this course' });
      }
    }

    // Get chapters ordered by sequence
    const { data: chapters, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('course_id', courseId)
      .order('sequence_order', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch chapters' });
    }

    // For students, add completion status and lock info
    if (userRole === 'student') {
      const { data: progress } = await supabase
        .from('progress')
        .select('chapter_id')
        .eq('student_id', userId)
        .eq('course_id', courseId);

      const completedChapterIds = new Set(progress?.map((p: { chapter_id: string }) => p.chapter_id) || []);

      const chaptersWithStatus = chapters?.map((chapter: { id: string; sequence_order: number }, index: number) => {
        const isCompleted = completedChapterIds.has(chapter.id);
        // Chapter is accessible if it's first, or previous chapter is completed
        const isAccessible = index === 0 || 
          (chapters[index - 1] && completedChapterIds.has(chapters[index - 1].id));

        return {
          ...chapter,
          is_completed: isCompleted,
          is_accessible: isAccessible
        };
      });

      return res.json({ chapters: chaptersWithStatus });
    }

    return res.json({ chapters });
  } catch (error) {
    console.error('Get chapters error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update chapter (Mentor only)
router.put('/:courseId/chapters/:chapterId', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { courseId, chapterId } = req.params;
    const { title, description, image_url, video_url } = req.body;
    const mentorId = req.user?.userId;

    // Check if course belongs to this mentor
    const { data: course } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', courseId)
      .single();

    if (!course || course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only edit your own courses' });
    }

    const { data: chapter, error } = await supabase
      .from('chapters')
      .update({ title, description, image_url, video_url })
      .eq('id', chapterId)
      .eq('course_id', courseId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update chapter' });
    }

    return res.json({ message: 'Chapter updated successfully', chapter });
  } catch (error) {
    console.error('Update chapter error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete chapter (Mentor only)
router.delete('/:courseId/chapters/:chapterId', authenticate, authorize('mentor'), async (req: AuthRequest, res: Response) => {
  try {
    const { courseId, chapterId } = req.params;
    const mentorId = req.user?.userId;

    // Check if course belongs to this mentor
    const { data: course } = await supabase
      .from('courses')
      .select('mentor_id')
      .eq('id', courseId)
      .single();

    if (!course || course.mentor_id !== mentorId) {
      return res.status(403).json({ error: 'Forbidden - You can only edit your own courses' });
    }

    const { error } = await supabase
      .from('chapters')
      .delete()
      .eq('id', chapterId)
      .eq('course_id', courseId);

    if (error) {
      return res.status(500).json({ error: 'Failed to delete chapter' });
    }

    return res.json({ message: 'Chapter deleted successfully' });
  } catch (error) {
    console.error('Delete chapter error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
