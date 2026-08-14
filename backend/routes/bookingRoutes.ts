import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  updateBookingStatus,
  rescheduleBooking,
  cancelBooking,
  addInternalNote,
  deleteBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getBookings);
router.get('/:id', getBookingById);
router.post('/', createBooking);
router.put('/:id', updateBooking);
router.patch('/status', updateBookingStatus);
router.patch('/reschedule', rescheduleBooking);
router.patch('/cancel', cancelBooking);
router.post('/:id/notes', addInternalNote);
router.delete('/:id', deleteBooking);

export default router;
