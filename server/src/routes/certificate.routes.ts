import { Router, Response } from 'express';
import { supabase } from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AuthRequest } from '../types';
import PDFDocument from 'pdfkit';

const router = Router();

// Get/Download certificate (Student only)
router.get('/:courseId', authenticate, authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user?.userId;

    // Check if student is assigned to this course
    const { data: assignment } = await supabase
      .from('course_assignments')
      .select('id')
      .eq('course_id', courseId)
      .eq('student_id', studentId)
      .single();

    if (!assignment) {
      return res.status(403).json({ error: 'Forbidden - You are not enrolled in this course' });
    }

    // Get course details
    const { data: course } = await supabase
      .from('courses')
      .select('id, title')
      .eq('id', courseId)
      .single();

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if course is 100% complete
    const { data: chapters } = await supabase
      .from('chapters')
      .select('id')
      .eq('course_id', courseId);

    const { data: progress } = await supabase
      .from('progress')
      .select('id')
      .eq('student_id', studentId)
      .eq('course_id', courseId);

    const totalChapters = chapters?.length || 0;
    const completedChapters = progress?.length || 0;

    if (totalChapters === 0 || completedChapters < totalChapters) {
      return res.status(403).json({ 
        error: 'Certificate not available. Complete all chapters first.',
        progress: {
          completed: completedChapters,
          total: totalChapters,
          percentage: totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0
        }
      });
    }

    // Get student details
    const { data: student } = await supabase
      .from('users')
      .select('name, email')
      .eq('id', studentId)
      .single();

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if certificate already exists
    let { data: certificate } = await supabase
      .from('certificates')
      .select('*')
      .eq('student_id', studentId)
      .eq('course_id', courseId)
      .single();

    // Create certificate record if not exists
    if (!certificate) {
      const { data: newCert, error } = await supabase
        .from('certificates')
        .insert({
          student_id: studentId,
          course_id: courseId
        })
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to generate certificate' });
      }
      certificate = newCert;
    }

    // Generate PDF certificate
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4'
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${courseId}.pdf`);

    doc.pipe(res);

    // Certificate design
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Border
    doc.rect(30, 30, pageWidth - 60, pageHeight - 60).stroke('#1a365d');
    doc.rect(40, 40, pageWidth - 80, pageHeight - 80).stroke('#2c5282');

    // Header
    doc.fontSize(16).fillColor('#718096').text('INTERNLEARN', 0, 80, { align: 'center' });
    
    doc.fontSize(42).fillColor('#1a365d').text('Certificate of Completion', 0, 120, { align: 'center' });

    // Decorative line
    doc.moveTo(pageWidth / 2 - 100, 180).lineTo(pageWidth / 2 + 100, 180).stroke('#e2e8f0');

    // Body text
    doc.fontSize(16).fillColor('#4a5568').text('This is to certify that', 0, 210, { align: 'center' });

    doc.fontSize(32).fillColor('#2d3748').text(student.name, 0, 240, { align: 'center' });

    doc.fontSize(16).fillColor('#4a5568').text('has successfully completed the course', 0, 280, { align: 'center' });

    doc.fontSize(26).fillColor('#2c5282').text(course.title, 0, 340, { align: 'center' });

    // Issue date
    const issueDate = new Date(certificate.issued_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    doc.fontSize(14).fillColor('#718096').text(`Issued on ${issueDate}`, 0, 420, { align: 'center' });

    // Certificate ID
    doc.fontSize(10).fillColor('#a0aec0').text(`Certificate ID: ${certificate.id}`, 0, 440, { align: 'center' });

    // Signature line
    doc.moveTo(pageWidth / 2 - 100, 480).lineTo(pageWidth / 2 + 100, 480).stroke('#cbd5e0');
    doc.fontSize(12).fillColor('#718096').text('InternLearn Team', 0, 500, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Generate certificate error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Check certificate eligibility (Student only)
router.get('/:courseId/check', authenticate, authorize('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user?.userId;

    // Check if student is assigned to this course
    const { data: assignment } = await supabase
      .from('course_assignments')
      .select('id')
      .eq('course_id', courseId)
      .eq('student_id', studentId)
      .single();

    if (!assignment) {
      return res.status(403).json({ error: 'Forbidden - You are not enrolled in this course' });
    }

    // Get progress
    const { data: chapters } = await supabase
      .from('chapters')
      .select('id')
      .eq('course_id', courseId);

    const { data: progress } = await supabase
      .from('progress')
      .select('id')
      .eq('student_id', studentId)
      .eq('course_id', courseId);

    const totalChapters = chapters?.length || 0;
    const completedChapters = progress?.length || 0;
    const percentage = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;
    const isEligible = totalChapters > 0 && completedChapters === totalChapters;

    // Check if certificate exists
    const { data: certificate } = await supabase
      .from('certificates')
      .select('id, issued_at')
      .eq('student_id', studentId)
      .eq('course_id', courseId)
      .single();

    return res.json({
      isEligible,
      hasDownloaded: !!certificate,
      certificate: certificate || null,
      progress: {
        completed: completedChapters,
        total: totalChapters,
        percentage
      }
    });
  } catch (error) {
    console.error('Check certificate error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
