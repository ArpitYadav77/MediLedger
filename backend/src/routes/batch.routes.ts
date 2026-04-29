import { Router } from 'express';
import { createBatch, getBatches, getBatchById, transferOwnership, updateBatchStatus, regenerateQR, syncBlockchainData } from '../controllers/batch.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { upload } from '../middlewares/upload.middleware';
import { Role } from '../types';

const router = Router();

router.route('/')
  .get(protect, getBatches)
  .post(protect, authorize(Role.MANUFACTURER), upload.single('certificate'), createBatch);

router.route('/:id')
  .get(protect, getBatchById);

router.post('/:id/transfer', protect, authorize(Role.MANUFACTURER, Role.DISTRIBUTOR), transferOwnership);
router.patch('/:id/status', protect, authorize(Role.MANUFACTURER, Role.DISTRIBUTOR, Role.PHARMACY, Role.REGULATOR), updateBatchStatus);
router.post('/:id/regenerate-qr', protect, authorize(Role.MANUFACTURER), regenerateQR);
router.patch('/:id/sync-chain', protect, authorize(Role.MANUFACTURER, Role.DISTRIBUTOR, Role.PHARMACY), syncBlockchainData);

export default router;
