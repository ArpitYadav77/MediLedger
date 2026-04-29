import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import batchRoutes from './batch.routes';
import scanRoutes from './scan.routes';
import alertRoutes from './alert.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/batches', batchRoutes);
router.use('/scans', scanRoutes);
router.use('/alerts', alertRoutes);

export default router;
