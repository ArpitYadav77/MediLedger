import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';
import { Role } from '../types';

export interface IUser extends Document {
  fullName: string;
  email: string;
  password?: string;
  role: Role;
  companyName: string;
  licenseNumber?: string;
  companyType?: string;
  address?: string;
  complianceStatus: string;
  walletAddress?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(Role), required: true },
    companyName: { type: String, required: true },
    licenseNumber: { type: String },
    companyType: { type: String },
    address: { type: String },
    complianceStatus: { type: String, default: 'pending' },
    walletAddress: { type: String },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword: string) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', userSchema);
