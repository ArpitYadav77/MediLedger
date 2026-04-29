import mongoose, { Document, Schema } from 'mongoose';
import { AlertSeverity, AlertStatus } from '../types';

export interface IAlert extends Document {
  type: string;
  severity: AlertSeverity;
  batchId?: string;
  batchRef?: mongoose.Types.ObjectId;
  message: string;
  status: AlertStatus;
  resolvedBy?: mongoose.Types.ObjectId;
  resolutionNotes?: string;
}

const alertSchema = new Schema<IAlert>(
  {
    type: { type: String, required: true }, // e.g., 'duplicate_scan', 'expired_medicine', 'counterfeit_detected'
    severity: { type: String, enum: Object.values(AlertSeverity), required: true },
    batchId: { type: String },
    batchRef: { type: Schema.Types.ObjectId, ref: 'Batch' },
    message: { type: String, required: true },
    status: { type: String, enum: Object.values(AlertStatus), default: AlertStatus.OPEN },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolutionNotes: { type: String },
  },
  { timestamps: true }
);

export const Alert = mongoose.model<IAlert>('Alert', alertSchema);
