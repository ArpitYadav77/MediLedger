import { z } from 'zod';

export const createBatchSchema = z.object({
  drugName: z.string().min(2, 'Drug name is required'),
  manufacturingDate: z.string().transform((str) => new Date(str)),
  expiryDate: z.string().transform((str) => new Date(str)),
  composition: z.string().optional().default('Not specified'),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  storageConditions: z.string().optional().default('Room Temperature (15-25°C)'),
  notes: z.string().optional(),
  assignedDistributor: z.string().optional(),
});

export const transferBatchSchema = z.object({
  newOwnerId: z.string().min(1, 'New owner ID is required'),
});

