import { Router } from 'express';
import {
  getActivityLogs,
  createActivityLogEndpoint,
} from '../controllers/activityLogController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, authorizeRoles('Admin'), getActivityLogs);
router.post('/', authenticateToken, createActivityLogEndpoint);

export default router;
