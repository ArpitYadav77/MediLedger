import mongoose, { Document, Schema } from 'mongoose';
import { BatchStatus, VerificationStatus } from '../types';

export interface IBatch extends Document {
  batchId: string;
  drugName: string;
  manufacturer: mongoose.Types.ObjectId;
  manufacturingDate: Date;
  expiryDate: Date;
  composition: string;
  quantity: number;
  storageConditions: string;
  certificateUrl?: string;
  currentOwner: mongoose.Types.ObjectId;
  status: BatchStatus;
  verificationStatus: VerificationStatus;
  notes?: string;
  qrCodeUrl?: string;
  txHash?: string;
  chainStatus?: 'pending' | 'synced' | 'failed';
  chainTimestamp?: Date;
  contractBatchId?: string;
  assignedDistributor?: mongoose.Types.ObjectId;
}

const batchSchema = new Schema<IBatch>(
  {
    batchId: { type: String, required: true, unique: true },
    drugName: { type: String, required: true },
    manufacturer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    manufacturingDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    composition: { type: String, required: true },
    quantity: { type: Number, required: true },
    storageConditions: { type: String, required: true },
    certificateUrl: { type: String },
    currentOwner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: Object.values(BatchStatus), default: BatchStatus.CREATED },
    verificationStatus: { type: String, enum: Object.values(VerificationStatus), default: VerificationStatus.UNVERIFIED },
    notes: { type: String },
    qrCodeUrl: { type: String },
    txHash: { type: String },
    chainStatus: { type: String, enum: ['pending', 'synced', 'failed'] },
    chainTimestamp: { type: Date },
    contractBatchId: { type: String },
    assignedDistributor: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Batch = mongoose.model<IBatch>('Batch', batchSchema);
