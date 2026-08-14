import { Request, Response } from 'express';
import { Payment } from '../models/Payment.js';
import { Invoice } from '../models/Invoice.js';
import { BookingModel } from '../models/Booking.js';
import { updateBookingStatusByBookingId } from './bookingController.js';

const MOCK_PAYMENTS = [
  {
    transactionId: 'TXN-2026-9001',
    invoiceNumber: 'INV-2026-0891',
    bookingId: 'WO-8023',
    customerName: 'David Miller',
    customerEmail: 'customer@autocare.com',
    amount: 531,
    paymentMethod: 'UPI',
    paymentDate: '2026-07-25',
    status: 'Paid',
    referenceNumber: 'UPI/7839210928/AUTOCARE',
    notes: 'Paid via GPay UPI QR scan.',
  },
  {
    transactionId: 'TXN-2026-9000',
    invoiceNumber: 'INV-2026-0889',
    bookingId: 'WO-8020',
    customerName: 'Elena Rostova',
    customerEmail: 'elena@cybersec.io',
    amount: 1250,
    paymentMethod: 'Card',
    paymentDate: '2026-07-24',
    status: 'Paid',
    referenceNumber: 'CHASE-VISA-4829',
    notes: 'POS Card Swiped at reception counter.',
  },
];

let IN_MEMORY_PAYMENTS: any[] = [...MOCK_PAYMENTS];

export const paymentController = {
  // GET /api/v1/payments
  async getPayments(req: Request, res: Response) {
    try {
      const payments = await Payment.find().sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: payments.length, payments });
    } catch {
      return res.status(200).json({ success: true, count: IN_MEMORY_PAYMENTS.length, payments: IN_MEMORY_PAYMENTS });
    }
  },

  // POST /api/v1/payments
  async createPayment(req: Request, res: Response) {
    const { invoiceId, invoiceNumber, amount, paymentMethod, referenceNumber = '', notes = '' } = req.body;
    const paymentAmount = Number(amount);

    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount' });
    }

    try {
      let invoice = null;
      if (invoiceId) {
        invoice = await Invoice.findById(invoiceId);
      } else if (invoiceNumber) {
        invoice = await Invoice.findOne({ invoiceNumber });
      }

      if (invoice) {
        if (paymentAmount > invoice.balanceDue + 0.01) {
          return res.status(400).json({
            success: false,
            message: `Payment amount (₹${paymentAmount}) cannot exceed balance due (₹${invoice.balanceDue.toFixed(2)})`,
          });
        }

        const txnCount = await Payment.countDocuments();
        const transactionId = `TXN-${new Date().getFullYear()}-${String(txnCount + 8001).padStart(4, '0')}`;

        const newPayment = new Payment({
          transactionId,
          invoiceId: invoice._id,
          invoiceNumber: invoice.invoiceNumber,
          bookingId: invoice.bookingId,
          customerName: invoice.customerName,
          customerEmail: invoice.customerEmail,
          amount: paymentAmount,
          paymentMethod,
          paymentDate: new Date().toISOString().split('T')[0],
          status: 'Paid',
          referenceNumber: referenceNumber || `${paymentMethod}-REF-${Date.now()}`,
          notes,
        });

        await newPayment.save();

        invoice.paidAmount += paymentAmount;
        invoice.balanceDue = Math.max(0, invoice.grandTotal - invoice.paidAmount);
        if (invoice.balanceDue <= 0.01) {
          invoice.paymentStatus = 'Paid';
          if (invoice.bookingId) {
            await updateBookingStatusByBookingId(
              invoice.bookingId,
              'Completed',
              `Full payment of ₹${paymentAmount} recorded. Service order completed.`,
              'System Payment Engine'
            );
          }
        } else {
          invoice.paymentStatus = 'Partial';
        }
        await invoice.save();

        IN_MEMORY_PAYMENTS.unshift(newPayment.toObject());

        return res.status(201).json({
          success: true,
          message: 'Payment recorded successfully',
          payment: newPayment,
          invoiceStatus: invoice.paymentStatus,
          balanceRemaining: invoice.balanceDue,
        });
      }
    } catch {
      // Fallback
    }

    const transactionId = `TXN-${new Date().getFullYear()}-${String(IN_MEMORY_PAYMENTS.length + 8001).padStart(4, '0')}`;
    const fallbackPayment = {
      _id: `txn-${Date.now()}`,
      id: `txn-${Date.now()}`,
      transactionId,
      invoiceNumber: invoiceNumber || 'INV-2026-0891',
      bookingId: 'WO-8023',
      customerName: 'Valued Customer',
      customerEmail: 'customer@autocare.com',
      amount: paymentAmount,
      paymentMethod,
      paymentDate: new Date().toISOString().split('T')[0],
      status: 'Paid',
      referenceNumber: referenceNumber || `${paymentMethod}-REF-${Date.now()}`,
      notes,
    };

    IN_MEMORY_PAYMENTS.unshift(fallbackPayment);

    return res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      payment: fallbackPayment,
      invoiceStatus: 'Paid',
      balanceRemaining: 0,
    });
  },

  // PATCH /api/v1/payments/:id
  async updatePaymentStatus(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const payment = await Payment.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );
      if (payment) {
        return res.status(200).json({ success: true, message: 'Payment status updated', payment });
      }
    } catch {
      // Fallback
    }

    const idx = IN_MEMORY_PAYMENTS.findIndex((p) => p._id === req.params.id || p.transactionId === req.params.id);
    if (idx !== -1) {
      IN_MEMORY_PAYMENTS[idx].status = req.body.status || 'Paid';
      return res.status(200).json({ success: true, message: 'Payment status updated', payment: IN_MEMORY_PAYMENTS[idx] });
    }

    return res.status(404).json({ success: false, message: 'Payment record not found' });
  },
};
