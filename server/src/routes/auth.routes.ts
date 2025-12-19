import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/database';
import { generateToken } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

// Register - Students only (mentors need admin approval)
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name, role } = req.body;

    // Validate input
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Only allow student or mentor registration
    const userRole: UserRole = role === 'mentor' ? 'mentor' : 'student';

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user - mentors are not approved by default
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email,
        password: hashedPassword,
        name,
        role: userRole,
        is_approved: userRole === 'student' // Students auto-approved, mentors need admin approval
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // Generate token only for students (mentors need approval first)
    if (userRole === 'student') {
      const token = generateToken(newUser.id, userRole);
      return res.status(201).json({
        message: 'Registration successful',
        token,
        user: { id: newUser.id, email: newUser.email, name: newUser.name, role: userRole }
      });
    }

    // Mentor registration message
    return res.status(201).json({
      message: 'Registration successful. Please wait for admin approval before logging in.',
      user: { id: newUser.id, email: newUser.email, name: newUser.name, role: userRole }
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if mentor is approved
    if (user.role === 'mentor' && !user.is_approved) {
      return res.status(403).json({ error: 'Your account is pending admin approval' });
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    return res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
