import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { Alert } from '../models/Alert';
import { sendResponse } from '../utils/responseFormatter';
import { AppError } from '../utils/AppError';
import { AlertStatus } from '../types';

export const getAlerts = asyncHandler(async (req: Request, res: Response) => {
  const { status, severity, type } = req.query;
  const filter: any = {};
  
  if (status)   filter.status   = status;
  if (severity) filter.severity = severity;
  // Support partial type match (e.g. "counterfeit" matches "counterfeit_detected")
  if (type)     filter.type     = { $regex: type as string, $options: 'i' };

  const alerts = await Alert.find(filter)
    .populate('resolvedBy', 'fullName companyName')
    .sort('-createdAt')
    .limit(100);

  sendResponse(res, 200, 'Alerts retrieved', { alerts });
});

export const resolveAlert = asyncHandler(async (req: any, res: Response) => {
  const { id } = req.params;
  const { resolutionNotes } = req.body;

  const alert = await Alert.findByIdAndUpdate(
    id,
    {
      status: AlertStatus.RESOLVED,
      resolvedBy: req.user.id,
      resolutionNotes,
    },
    { new: true }
  );

  if (!alert) {
    throw new AppError('Alert not found', 404);
  }

  sendResponse(res, 200, 'Alert resolved', { alert });
});

