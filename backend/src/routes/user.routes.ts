import { Router } from 'express';
import { updateProfile, getCompanyDetails, getUsersByRole } from '../controllers/user.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { Role } from '../types';

const router = Router();

router.put('/profile', protect, updateProfile);
router.get('/company/:companyId', protect, getCompanyDetails);
router.get('/role', protect, authorize(Role.REGULATOR, Role.MANUFACTURER), getUsersByRole);

export default router;
