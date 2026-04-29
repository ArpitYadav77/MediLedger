import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { User } from '../models/User';
import { sendResponse } from '../utils/responseFormatter';
import { updateProfileSchema } from '../validators/auth.validator';
import { AppError } from '../utils/AppError';

export const updateProfile = asyncHandler(async (req: any, res: Response) => {
  const validatedData = updateProfileSchema.parse(req.body);

  const updatedUser = await User.findByIdAndUpdate(req.user.id, validatedData, {
    new: true,
    runValidators: true,
  });

  sendResponse(res, 200, 'Profile updated successfully', { user: updatedUser });
});

export const getCompanyDetails = asyncHandler(async (req: any, res: Response) => {
  const { companyId } = req.params;
  const company = await User.findById(companyId).select('-password');
  
  if (!company) {
    throw new AppError('Company not found', 404);
  }

  sendResponse(res, 200, 'Company details retrieved', { company });
});

export const getUsersByRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.query;
  const query = role ? { role } : {};
  
  const users = await User.find(query).select('fullName email role companyName');
  
  sendResponse(res, 200, 'Users retrieved', { users });
});
