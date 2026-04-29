import { z } from 'zod';
import { Role } from '../types';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.nativeEnum(Role),
  companyName: z.string().min(2, 'Company name is required'),
  licenseNumber: z.string().optional(),
  companyType: z.string().optional(),
  address: z.string().optional(),
  walletAddress: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  companyName: z.string().min(2).optional(),
  address: z.string().optional(),
});
