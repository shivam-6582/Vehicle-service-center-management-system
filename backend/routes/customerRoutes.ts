import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customerController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Customer APIs
router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', authorizeRoles('Admin'), createCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', authorizeRoles('Admin'), deleteCustomer);

export default router;
