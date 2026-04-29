import { Router } from 'express';
import { getAlerts, resolveAlert } from '../controllers/alert.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { Role } from '../types';

const router = Router();

// All authenticated users can view alerts (for dashboard)
router.get('/', protect, getAlerts);

// Only Regulator / Manufacturer can resolve
router.patch('/:id/resolve', protect, authorize(Role.REGULATOR, Role.MANUFACTURER), resolveAlert);

export default router;

