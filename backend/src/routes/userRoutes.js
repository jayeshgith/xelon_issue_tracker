import { Router } from 'express';
import {
  createDeveloper,
  getDeveloperCredential,
  getDevelopers,
  getReactivationRequests,
  getUsers,
  resolveRequest,
  updateDeveloper,
  updateDeveloperStatus,
  updateUserStatus
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/', getUsers);
router.patch('/:id/status', updateUserStatus);
router.get('/reactivation-requests', getReactivationRequests);
router.patch('/reactivation-requests/:id/resolve', resolveRequest);
router.get('/developers', getDevelopers);
router.post('/developers', createDeveloper);
router.put('/developers/:id', updateDeveloper);
router.patch('/developers/:id/status', updateDeveloperStatus);
router.get('/developers/:id/credential', getDeveloperCredential);

export default router;
