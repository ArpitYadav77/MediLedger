import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ScanLog } from '../models/ScanLog';
import { Batch } from '../models/Batch';
import { Alert } from '../models/Alert';
import { sendResponse } from '../utils/responseFormatter';
import { VerificationStatus, AlertSeverity, BatchStatus } from '../types';

export const verifyBatch = asyncHandler(async (req: any, res: Response) => {
  const { batchId, location } = req.body;
  const scannerType = req.user ? req.user.role.toLowerCase() : 'customer';
  const scannerId = req.user ? req.user.id : undefined;

  const batch = await Batch.findOne({ batchId }).populate('manufacturer', 'companyName');
  
  let result = VerificationStatus.GENUINE;
  let suspicious = false;

  if (!batch) {
    result = VerificationStatus.COUNTERFEIT;
    suspicious = true;
  } else if (new Date(batch.expiryDate) < new Date()) {
    result = VerificationStatus.EXPIRED;
    suspicious = true;
  } else if (batch.status === BatchStatus.FLAGGED) {
    result = VerificationStatus.COUNTERFEIT;
    suspicious = true;
  }

  // Check for duplicate recent scans (suspicious activity)
  if (batch) {
    const recentScans = await ScanLog.countDocuments({
      batchId,
      timestamp: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });

    if (recentScans > 5) { // More than 5 scans in 24h is suspicious
      result = VerificationStatus.DUPLICATE;
      suspicious = true;
      
      await Alert.create({
        type: 'duplicate_scan',
        severity: AlertSeverity.MEDIUM,
        batchId: batch.batchId,
        batchRef: batch._id,
        message: `High volume of scans (${recentScans + 1}) detected for batch ${batchId} in the last 24 hours.`,
      });
    }
  }

  // Log the scan
  const scanLog = await ScanLog.create({
    batchId,
    batchRef: batch ? batch._id : undefined,
    scannerType,
    scannerId,
    location,
    result,
    suspicious,
    ipAddress: req.ip
  });

  if (!batch) {
    return sendResponse(res, 200, 'Verification complete - Counterfeit detected', {
      result,
      scanLogId: scanLog._id
    });
  }

  sendResponse(res, 200, 'Verification complete', {
    result,
    batch: {
      drugName: batch.drugName,
      manufacturer: (batch.manufacturer as any).companyName,
      manufacturingDate: batch.manufacturingDate,
      expiryDate: batch.expiryDate,
      status: batch.status,
    },
    scanLogId: scanLog._id
  });
});

export const getScanLogs = asyncHandler(async (req: Request, res: Response) => {
  const { batchId } = req.query;
  const filter = batchId ? { batchId } : {};

  const logs = await ScanLog.find(filter)
    .populate('scannerId', 'fullName companyName role')
    .sort('-timestamp');

  sendResponse(res, 200, 'Scan logs retrieved', { logs });
});
