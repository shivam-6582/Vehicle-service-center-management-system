import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';

const router = Router();

router.get('/', paymentController.getPayments);
router.post('/', paymentController.createPayment);
router.patch('/:id', paymentController.updatePaymentStatus);

export default router;
