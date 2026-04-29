import mongoose, { Document, Schema } from 'mongoose';
import { VerificationStatus } from '../types';

export interface IScanLog extends Document {
  batchId: string;
  batchRef: mongoose.Types.ObjectId;
  scannerType: 'pharmacy' | 'customer' | 'regulator' | 'distributor';
  scannerId?: mongoose.Types.ObjectId;
  location?: string;
  timestamp: Date;
  result: VerificationStatus;
  suspicious: boolean;
  ipAddress?: string;
}

const scanLogSchema = new Schema<IScanLog>(
  {
    batchId: { type: String, required: true },
    batchRef: { type: Schema.Types.ObjectId, ref: 'Batch' },
    scannerType: { type: String, enum: ['pharmacy', 'customer', 'regulator', 'distributor'], required: true },
    scannerId: { type: Schema.Types.ObjectId, ref: 'User' },
    location: { type: String },
    timestamp: { type: Date, default: Date.now },
    result: { type: String, enum: Object.values(VerificationStatus), required: true },
    suspicious: { type: Boolean, default: false },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

export const ScanLog = mongoose.model<IScanLog>('ScanLog', scanLogSchema);
