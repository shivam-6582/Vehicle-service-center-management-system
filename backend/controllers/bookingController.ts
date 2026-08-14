import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { BookingModel } from '../models/Booking.js';
import { CustomerModel } from '../models/Customer.js';
import { isBookingEligibleForInvoicing } from '../config/businessRules.js';

const getBookingFilter = (id: string) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ _id: id }, { bookingId: id }] };
  }
  return { bookingId: id };
};

export const findBookingByBookingId = async (bookingId: string) => {
  try {
    const dbBooking = await (BookingModel as any).findOne(getBookingFilter(bookingId));
    if (dbBooking) {
      return typeof dbBooking.toObject === 'function' ? dbBooking.toObject() : dbBooking;
    }
  } catch (err) {
    console.error('[findBookingByBookingId Error]', err);
  }
  return null;
};

export const updateBookingStatusByBookingId = async (
  bookingId: string,
  newStatus: any,
  description?: string,
  updatedBy: string = 'System Engine'
) => {
  try {
    const dbBooking = await (BookingModel as any).findOne(getBookingFilter(bookingId));
    if (dbBooking) {
      dbBooking.status = newStatus;
      if (description) {
        dbBooking.timeline.push({
          status: newStatus,
          description,
          updatedBy,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        });
      }
      await dbBooking.save();
      return dbBooking;
    }
  } catch (err) {
    console.error('[updateBookingStatusByBookingId Error]', err);
  }
  return null;
};

export const getBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userRole = req.user?.role;
    const userEmail = req.user?.email;
    const userName = req.user?.name;
    const userId = req.user?.id;

    let bookings: any[] = [];

    if (userRole === 'Customer') {
      const emailLower = (userEmail || '').toLowerCase();

      let custIdFromDoc = '';
      try {
        const custDoc = await (CustomerModel as any).findOne({
          $or: [
            { userId: userId },
            { email: { $regex: new RegExp(`^${userEmail}$`, 'i') } },
          ],
        });
        if (custDoc) {
          custIdFromDoc = custDoc.customerId;
        }
      } catch (custErr) {
        // Customer doc lookup non-blocking
      }

      const orConditions: any[] = [
        { customerEmail: { $regex: new RegExp(`^${userEmail}$`, 'i') } },
        { customerEmail: emailLower },
        { customerId: userId },
      ];

      if (custIdFromDoc) {
        orConditions.push({ customerId: custIdFromDoc });
      }

      if (userName) {
        orConditions.push({ customerName: { $regex: new RegExp(`^${userName}$`, 'i') } });
      }

      bookings = await (BookingModel as any).find({ $or: orConditions }).sort({ createdAt: -1 });
    } else {
      // Admin role sees ALL bookings from MongoDB
      bookings = await (BookingModel as any).find().sort({ createdAt: -1 });
    }

    const formattedBookings = bookings.map((b) => {
      const copy = typeof b.toObject === 'function' ? b.toObject() : { ...b };
      if (userRole === 'Customer') {
        delete copy.internalNotes;
      }
      copy.eligibleForInvoicing = isBookingEligibleForInvoicing(copy.status);
      return copy;
    });

    let finalBookings = formattedBookings;
    if (req.query.eligibleOnly === 'true') {
      finalBookings = formattedBookings.filter((b) => b.eligibleForInvoicing);
    }

    return res.status(200).json({
      success: true,
      count: finalBookings.length,
      bookings: finalBookings,
    });
  } catch (error: any) {
    console.error('[getBookings ERROR]', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch bookings.' });
  }
};

export const getBookingById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userRole = req.user?.role;
    const userEmail = req.user?.email;

    const booking = await (BookingModel as any).findOne(getBookingFilter(id));

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    if (userRole === 'Customer' && booking.customerEmail.toLowerCase() !== (userEmail || '').toLowerCase()) {
      return res.status(403).json({ success: false, message: 'Access denied to booking record.' });
    }

    const bookingData = typeof booking.toObject === 'function' ? booking.toObject() : { ...booking };
    if (userRole === 'Customer') {
      delete bookingData.internalNotes;
    }

    return res.status(200).json({ success: true, booking: bookingData });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      vehicleDetails,
      serviceType,
      preferredDate,
      timeSlot,
      complaint,
      images,
      priority,
      customerName,
      customerPhone,
      customerEmail,
    } = req.body;

    // Validations
    if (!vehicleDetails || !vehicleDetails.licensePlate || !vehicleDetails.make || !vehicleDetails.model) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle details (License Plate, Make, Model) are required for booking.',
      });
    }

    if (!serviceType) {
      return res.status(400).json({ success: false, message: 'Please select a valid Service Type.' });
    }

    if (!preferredDate) {
      return res.status(400).json({ success: false, message: 'Preferred Date is required.' });
    }

    // Prevent past dates
    const today = new Date().toISOString().split('T')[0];
    if (preferredDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot schedule service for past dates. Please select today or a future date.',
      });
    }

    if (!timeSlot) {
      return res.status(400).json({ success: false, message: 'Time Slot is required.' });
    }

    // Validate Complaint length (20 to 1000 characters)
    const cleanComplaint = (complaint || '').trim();
    if (cleanComplaint.length < 20) {
      return res.status(400).json({
        success: false,
        message: `Issue description must be at least 20 characters (current: ${cleanComplaint.length}).`,
      });
    }
    if (cleanComplaint.length > 1000) {
      return res.status(400).json({
        success: false,
        message: `Issue description cannot exceed 1000 characters (current: ${cleanComplaint.length}).`,
      });
    }

    // Validate Images count (Max 5)
    if (images && Array.isArray(images) && images.length > 5) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 5 vehicle images can be attached per booking.',
      });
    }

    const plateUpper = vehicleDetails.licensePlate.trim().toUpperCase();

    // Prevent double booking for same vehicle on same date & time slot
    const existingBooking = await (BookingModel as any).findOne({
      'vehicleDetails.licensePlate': plateUpper,
      preferredDate,
      timeSlot,
      status: { $nin: ['Cancelled', 'Rejected'] },
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: `Vehicle ${plateUpper} already has an active appointment on ${preferredDate} during ${timeSlot}.`,
      });
    }

    const bookingId = `BK-${Math.floor(8000 + Math.random() * 2000)}`;
    const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const initialTimeline = [
      {
        status: 'Pending' as const,
        description: `Service booking created for ${serviceType}. Pending workshop confirmation.`,
        updatedBy: req.user?.name || customerName || 'Customer',
        timestamp: nowFormatted,
      },
    ];

    const finalEmail = (customerEmail || req.user?.email || 'customer@autocare.com').toLowerCase();
    const finalCustomerName = customerName || req.user?.name || 'Valued Customer';

    let finalCustId = req.user?.id || 'CUST-NEW';
    try {
      const custDoc = await (CustomerModel as any).findOne({
        $or: [{ userId: req.user?.id }, { email: finalEmail }],
      });
      if (custDoc) {
        finalCustId = custDoc.customerId;
      }
    } catch {
      // Non-blocking
    }

    const newBookingData = {
      bookingId,
      customerId: finalCustId,
      customerName: finalCustomerName,
      customerEmail: finalEmail,
      customerPhone: customerPhone || '5550192834',
      vehicleDetails: {
        licensePlate: plateUpper,
        make: vehicleDetails.make.trim(),
        model: vehicleDetails.model.trim(),
        year: Number(vehicleDetails.year) || new Date().getFullYear(),
        vehicleType: vehicleDetails.vehicleType || 'Sedan',
      },
      serviceType,
      preferredDate,
      timeSlot,
      complaint: cleanComplaint,
      images: images || [],
      status: 'Pending' as const,
      priority: priority || 'Medium',
      estimatedCost: getEstimatedCostForService(serviceType),
      timeline: initialTimeline,
      internalNotes: [],
    };

    const createdBooking = await (BookingModel as any).create(newBookingData);

    return res.status(201).json({
      success: true,
      message: 'Service appointment successfully booked!',
      booking: createdBooking,
    });
  } catch (error: any) {
    console.error('[createBooking ERROR]', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to submit service booking.' });
  }
};

export const updateBookingStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { bookingId, status, note, assignedAdmin, estimatedCost, estimatedCompletion } = req.body;

    if (!bookingId || !status) {
      return res.status(400).json({ success: false, message: 'Booking ID and Status are required.' });
    }

    const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const booking = await (BookingModel as any).findOne(getBookingFilter(bookingId));

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const newTimelineEvent = {
      status,
      description: note || `Status updated to ${status}.`,
      updatedBy: req.user?.name || 'Admin Specialist',
      timestamp: nowFormatted,
    };

    if (!booking.timeline) booking.timeline = [];
    booking.timeline.push(newTimelineEvent);

    booking.status = status;
    if (assignedAdmin) booking.assignedAdmin = assignedAdmin;
    if (estimatedCost !== undefined) booking.estimatedCost = Number(estimatedCost);
    if (estimatedCompletion) booking.estimatedCompletion = estimatedCompletion;

    await booking.save();

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}.`,
      booking,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const rescheduleBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { bookingId, preferredDate, timeSlot, reason } = req.body;

    if (!bookingId || !preferredDate || !timeSlot) {
      return res.status(400).json({ success: false, message: 'Booking ID, Date and Time Slot are required.' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (preferredDate < today) {
      return res.status(400).json({ success: false, message: 'Cannot reschedule to a past date.' });
    }

    const booking = await (BookingModel as any).findOne(getBookingFilter(bookingId));

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user?.role === 'Customer' && !['Pending'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Bookings can only be rescheduled prior to workshop approval. Please contact service advisor.',
      });
    }

    const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);

    booking.preferredDate = preferredDate;
    booking.timeSlot = timeSlot;

    const rescheduleEvent = {
      status: booking.status,
      description: `Appointment rescheduled to ${preferredDate} (${timeSlot}). ${reason ? `Reason: ${reason}` : ''}`,
      updatedBy: req.user?.name || 'Customer',
      timestamp: nowFormatted,
    };

    if (!booking.timeline) booking.timeline = [];
    booking.timeline.push(rescheduleEvent);

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Service booking rescheduled successfully.',
      booking,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { bookingId, reason } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await (BookingModel as any).findOne(getBookingFilter(bookingId));

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user?.role === 'Customer' && ['Completed', 'Repair In Progress', 'Ready For Pickup'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking once service/repair has commenced.',
      });
    }

    const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);

    booking.status = 'Cancelled';
    const cancelEvent = {
      status: 'Cancelled' as const,
      description: `Service booking cancelled. ${reason ? `Reason: ${reason}` : ''}`,
      updatedBy: req.user?.name || 'Customer',
      timestamp: nowFormatted,
    };

    if (!booking.timeline) booking.timeline = [];
    booking.timeline.push(cancelEvent);

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addInternalNote = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({ success: false, message: 'Note text cannot be empty.' });
    }

    if (req.user?.role === 'Customer') {
      return res.status(403).json({ success: false, message: 'Only Workshop Administrators can add internal notes.' });
    }

    const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newNote = {
      id: `note_${Date.now()}`,
      note: note.trim(),
      author: req.user?.name || 'Admin',
      timestamp: nowFormatted,
    };

    const booking = await (BookingModel as any).findOne(getBookingFilter(id));

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (!booking.internalNotes) booking.internalNotes = [];
    booking.internalNotes.push(newNote);

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Internal note added.',
      notes: booking.internalNotes,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await (BookingModel as any).findOneAndUpdate(
      getBookingFilter(id),
      updates,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking details updated.',
      booking: updated,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await (BookingModel as any).findOneAndDelete(getBookingFilter(id));

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    return res.status(200).json({ success: true, message: 'Booking deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

function getEstimatedCostForService(type: string): number {
  switch (type) {
    case 'General Service':
      return 180;
    case 'Engine Repair':
      return 750;
    case 'Oil Change':
      return 120;
    case 'Wheel Alignment':
      return 140;
    case 'Brake Service':
      return 320;
    case 'AC Service':
      return 240;
    case 'Battery Replacement':
      return 190;
    case 'Tyre Replacement':
      return 400;
    case 'Dent & Paint':
      return 550;
    case 'Electrical Repair':
      return 310;
    case 'Insurance Claim':
      return 0;
    default:
      return 150;
  }
}
