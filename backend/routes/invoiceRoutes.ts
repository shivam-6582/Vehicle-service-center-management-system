import { Router } from 'express';
import { invoiceController } from '../controllers/invoiceController.js';

const router = Router();

router.get('/', invoiceController.getInvoices);
router.get('/:id', invoiceController.getInvoiceById);
router.post('/', invoiceController.createInvoice);

export default router;
