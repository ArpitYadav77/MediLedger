import { Response } from 'express';

export const sendResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data?: any,
  meta?: any
) => {
  return res.status(statusCode).json({
    status: `${statusCode}`.startsWith('4') || `${statusCode}`.startsWith('5') ? 'error' : 'success',
    message,
    data,
    meta,
  });
};
