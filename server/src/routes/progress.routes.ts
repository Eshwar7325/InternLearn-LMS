import { Router, Response } from 'express';
import { supabase } from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Complete a chapter (Student only)
router.post('/:chapterId/complete', authenticate, authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { chapterId } = req.params;
    const studentId = req.user?.userId;

    // Get chapter details
    const { data: chapter, error: chapterError } = await supabase
      .from('chapters')
      .select('id, course_id, sequence_order')
      .eq('id', chapterId)
      .single();

    if (chapterError || !chapter) {
      return res.status(404).json({ error: 'Chapter not found' });
    }

    // Check if student is assigned to this course
    const { data: assignment } = await supabase
      .from('course_assignments')
      .select('id')
      .eq('course_id', chapter.course_id)
      .eq('student_id', studentId)
      .single();

    if (!assignment) {
      return res.status(403).json({ error: 'Forbidden - You are not enrolled in this course' });
    }

    // Check if already completed
    const { data: existingProgress } = await supabase
      .from('progress')
      .select('id')
      .eq('student_id', studentId)
      .eq('chapter_id', chapterId)
      .single();

    if (existingProgress) {
      return res.status(400).json({ error: 'Chapter already completed' });
    }

    // Check sequential completion - can only complete if previous chapter is done
    if (chapter.sequence_order > 1) {
      // Get previous chapter
      const { data: previousChapter } = await supabase
        .from('chapters')
        .select('id')
        .eq('course_id', chapter.course_id)
        .eq('sequence_order', chapter.sequence_order - 1)
        .single();

      if (previousChapter) {
        const { data: previousProgress } = await supabase
          .from('progress')
          .select('id')
          .eq('student_id', studentId)
          .eq('chapter_id', previousChapter.id)
          .single();

        if (!previousProgress) {
          return res.status(400).json({ 
            error: 'Cannot skip chapters. Please complete the previous chapter first.' 
          });
        }
      }
    }

    // Mark chapter as complete
    const { error } = await supabase
      .from('progress')
      .insert({
        student_id: studentId,
        chapter_id: chapterId,
        course_id: chapter.course_id
      });

    if (error) {
      return res.status(500).json({ error: 'Failed to mark chapter as complete' });
    }

    // Calculate new progress percentage
    const { data: totalChapters } = await supabase
      .from('chapters')
      .select('id')
      .eq('course_id', chapter.course_id);

    const { data: completedChapters } = await supabase
      .from('progress')
      .select('id')
      .eq('student_id', studentId)
      .eq('course_id', chapter.course_id);

    const total = totalChapters?.length || 0;
    const completed = completedChapters?.length || 0;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return res.json({ 
      message: 'Chapter completed successfully',
      progress: {
        completedChapters: completed,
        totalChapters: total,
        percentage
      }
    });
  } catch (error) {
    console.error('Complete chapter error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get my progress (Student only)
router.get('/my', authenticate, authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user?.userId;

    // Get all assigned courses
    const { data: assignments } = await supabase
      .from('course_assignments')
      .select('course_id')
      .eq('student_id', studentId);

    if (!assignments || assignments.length === 0) {
      return res.json({ courses: [] });
    }

    const courseIds = assignments.map((a: { course_id: string }) => a.course_id);

    // Get course details
    const { data: courses } = await supabase
      .from('courses')
      .select('id, title, description')
      .in('id', courseIds);

    // Calculate progress for each course
    const coursesWithProgress = await Promise.all(
      (courses || []).map(async (course: { id: string; title: string; description: string }) => {
        // Get total chapters
        const { data: chapters } = await supabase
          .from('chapters')
          .select('id')
          .eq('course_id', course.id);

        // Get completed chapters
        const { data: progress } = await supabase
          .from('progress')
          .select('id, chapter_id, completed_at')
          .eq('student_id', studentId)
          .eq('course_id', course.id);

        const total = chapters?.length || 0;
        const completed = progress?.length || 0;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          ...course,
          totalChapters: total,
          completedChapters: completed,
          progressPercentage: percentage,
          isCompleted: percentage === 100
        };
      })
    );

    return res.json({ courses: coursesWithProgress });
  } catch (error) {
    console.error('Get progress error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
