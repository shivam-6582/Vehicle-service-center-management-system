import { Router } from 'express';
import {
  exportFullDatabase,
  restoreDatabase,
  exportModuleCsv,
} from '../controllers/backupController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/export-json', authenticateToken, authorizeRoles('Admin'), exportFullDatabase);
router.post('/restore', authenticateToken, authorizeRoles('Admin'), restoreDatabase);
router.get('/export-module/:moduleName', authenticateToken, authorizeRoles('Admin'), exportModuleCsv);

export default router;
