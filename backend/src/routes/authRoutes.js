import { Router } from 'express';
import {
  completePasswordReset,
  login,
  me,
  register,
  requestPasswordReset,
  requestReactivation,
  updateMyPassword,
  updateMyProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password', completePasswordReset);
router.post('/reactivation-request', requestReactivation);
router.put('/profile', protect, updateMyProfile);
router.put('/change-password', protect, updateMyPassword);

export default router;
