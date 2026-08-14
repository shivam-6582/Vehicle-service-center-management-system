import { Router } from 'express';
import { inventoryController } from '../controllers/inventoryController.js';

const router = Router();

router.get('/', inventoryController.getInventoryItems);
router.get('/:id', inventoryController.getInventoryById);
router.post('/', inventoryController.createInventoryItem);
router.put('/:id', inventoryController.updateInventoryItem);
router.delete('/:id', inventoryController.deleteInventoryItem);

export default router;
