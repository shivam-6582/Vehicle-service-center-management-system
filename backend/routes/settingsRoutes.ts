import { Router } from 'express';
import {
  getSettings,
  updateSettings,
  getEmailTemplates,
  sendTestEmail,
} from '../controllers/settingsController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, getSettings);
router.put('/', authenticateToken, authorizeRoles('Admin'), updateSettings);
router.get('/email-templates', authenticateToken, authorizeRoles('Admin'), getEmailTemplates);
router.post('/send-test-email', authenticateToken, authorizeRoles('Admin'), sendTestEmail);

export default router;
