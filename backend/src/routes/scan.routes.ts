import { Router } from 'express';
import { verifyBatch, getScanLogs } from '../controllers/scan.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { Role } from '../types';

const router = Router();

// Public verification route (for customers)
router.post('/verify', verifyBatch);

// Protected routes
router.get('/logs', protect, authorize(Role.REGULATOR, Role.MANUFACTURER), getScanLogs);

export default router;
