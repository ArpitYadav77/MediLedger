import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { User } from '../models/User';
import { sendResponse } from '../utils/responseFormatter';
import { generateTokens } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { registerSchema, loginSchema } from '../validators/auth.validator';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = registerSchema.parse(req.body);

  const existingUser = await User.findOne({ email: validatedData.email });
  if (existingUser) {
    throw new AppError('Email already in use', 400);
  }

  const user = await User.create(validatedData);

  const { accessToken, refreshToken } = generateTokens(String(user._id), user.role);

  sendResponse(res, 201, 'User registered successfully', {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      companyName: user.companyName,
    },
    accessToken,
    refreshToken,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const { accessToken, refreshToken } = generateTokens(String(user._id), user.role);

  sendResponse(res, 200, 'Login successful', {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      companyName: user.companyName,
    },
    accessToken,
    refreshToken,
  });
});

export const getMe = asyncHandler(async (req: any, res: Response) => {
  sendResponse(res, 200, 'User details retrieved', { user: req.user });
});
