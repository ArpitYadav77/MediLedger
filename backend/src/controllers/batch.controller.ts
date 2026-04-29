import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { Batch } from '../models/Batch';
import { sendResponse } from '../utils/responseFormatter';
import { createBatchSchema, transferBatchSchema } from '../validators/batch.validator';
import { AppError } from '../utils/AppError';
import { generateAndUploadQR } from '../utils/qrCode';
import crypto from 'crypto';
import { BatchStatus, AlertSeverity } from '../types';
import { Alert } from '../models/Alert';
import cloudinary from '../config/cloudinary';

export const createBatch = asyncHandler(async (req: any, res: Response) => {
  const validatedData = createBatchSchema.parse(req.body);
  
  const batchId = `BATCH-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  
  // Generate QR
  const qrDataUrl = await generateAndUploadQR(batchId);

  let certificateUrl;
  if (req.file) {
    // Upload buffer to Cloudinary
    try {
      certificateUrl = await new Promise<string>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'mediledger/certificates' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result!.secure_url);
          }
        );
        uploadStream.end(req.file.buffer);
      });
    } catch (err) {
      console.warn('Cloudinary upload failed for certificate, skipping:', err);
    }
  }

  const batch = await Batch.create({
    ...validatedData,
    batchId,
    manufacturer: req.user.id,
    currentOwner: req.user.id,
    qrCodeUrl: qrDataUrl,
    certificateUrl,
  });

  sendResponse(res, 201, 'Batch created successfully', { batch });
});

export const getBatches = asyncHandler(async (req: Request, res: Response) => {
  const { status, drugName } = req.query;
  const filter: any = {};
  
  if (status) filter.status = status;
  if (drugName) filter.drugName = { $regex: drugName, $options: 'i' };

  const batches = await Batch.find(filter)
    .populate('manufacturer', 'companyName')
    .populate('currentOwner', 'companyName')
    .sort('-createdAt');

  sendResponse(res, 200, 'Batches retrieved', { batches });
});

export const getBatchById = asyncHandler(async (req: Request, res: Response) => {
  const batch = await Batch.findOne({ batchId: req.params.id })
    .populate('manufacturer', 'companyName fullName email')
    .populate('currentOwner', 'companyName fullName email');
    
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  sendResponse(res, 200, 'Batch retrieved', { batch });
});

export const transferOwnership = asyncHandler(async (req: any, res: Response) => {
  const { newOwnerId } = transferBatchSchema.parse(req.body);
  const { id } = req.params;

  const batch = await Batch.findOne({ batchId: id });
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  if (batch.currentOwner.toString() !== req.user.id.toString()) {
    throw new AppError('Not authorized to transfer this batch', 403);
  }

  batch.currentOwner = newOwnerId as any;
  batch.status = BatchStatus.IN_TRANSIT;
  await batch.save();

  sendResponse(res, 200, 'Batch ownership transferred', { batch });
});

export const updateBatchStatus = asyncHandler(async (req: any, res: Response) => {
  const { status } = req.body;
  const { id } = req.params;

  const batch = await Batch.findOne({ batchId: id });
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  if (batch.currentOwner.toString() !== req.user.id.toString() && req.user.role !== 'Regulator') {
    throw new AppError('Not authorized to update this batch status', 403);
  }

  batch.status = status;
  await batch.save();

  // If flagged, create alert
  if (status === BatchStatus.FLAGGED) {
    await Alert.create({
      type: 'suspicious_activity',
      severity: AlertSeverity.HIGH,
      batchId: batch.batchId,
      batchRef: batch._id,
      message: `Batch ${batch.batchId} has been flagged as suspicious by ${req.user.companyName}`,
    });
  }

  sendResponse(res, 200, 'Batch status updated', { batch });
});

export const regenerateQR = asyncHandler(async (req: any, res: Response) => {
  const { id } = req.params;

  const batch = await Batch.findOne({ batchId: id });
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  if (batch.manufacturer.toString() !== req.user.id.toString()) {
    throw new AppError('Not authorized to regenerate QR for this batch', 403);
  }

  const qrDataUrl = await generateAndUploadQR(batch.batchId);
  batch.qrCodeUrl = qrDataUrl;
  await batch.save();

  sendResponse(res, 200, 'QR Code regenerated', { qrCodeUrl: qrDataUrl });
});

export const syncBlockchainData = asyncHandler(async (req: any, res: Response) => {
  const { id } = req.params;
  const { txHash, chainStatus, chainTimestamp, contractBatchId } = req.body;

  const batch = await Batch.findOne({ batchId: id });
  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  // Allow manufacturer or current owner to sync
  if (batch.manufacturer.toString() !== req.user.id.toString() && batch.currentOwner.toString() !== req.user.id.toString()) {
    throw new AppError('Not authorized to sync blockchain data for this batch', 403);
  }

  if (txHash) batch.txHash = txHash;
  if (chainStatus) batch.chainStatus = chainStatus;
  if (chainTimestamp) batch.chainTimestamp = chainTimestamp;
  if (contractBatchId) batch.contractBatchId = contractBatchId;

  await batch.save();

  sendResponse(res, 200, 'Blockchain data synced successfully', { batch });
});
