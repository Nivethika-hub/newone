import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

const generateToken = (id: string): string => {
  const secret = process.env.JWT_SECRET || 'fallback_secret';
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
};

// @route  POST /api/auth/signup
// @desc   Register a new user
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      res.status(400).json({ message: 'Please provide email, username and password' });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({ message: 'User with this email already exists' });
      return;
    }

    const user = await User.create({ email, username, password });
    const token = generateToken(user._id.toString());

    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// @route  POST /api/auth/login
// @desc   Login and get a token
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Please provide email and password' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = generateToken(user._id.toString());

    res.json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route  GET /api/auth/verify
// @desc   Verify token and return current user
router.get('/verify', protect, (req: AuthRequest, res: Response): void => {
  const user = req.user!;
  res.json({
    user: {
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      profileImage: user.profileImage,
    },
  });
});

// @route  PUT /api/auth/profile
// @desc   Update profile (username, profileImage)
router.put('/profile', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username, profileImage } = req.body;
    const user = req.user!;

    if (username) user.username = username;
    if (profileImage) user.profileImage = profileImage;
    await user.save();

    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

export default router;
