import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  transactionId: string;
  invoiceId: mongoose.Types.ObjectId;
  invoiceNumber: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Net Banking' | 'Wallet';
  paymentDate: string;
  status: 'Paid' | 'Pending' | 'Partial' | 'Refunded' | 'Cancelled';
  referenceNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema(
  {
    transactionId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
    invoiceNumber: { type: String, required: true },
    bookingId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Card', 'Net Banking', 'Wallet'],
      required: true,
    },
    paymentDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['Paid', 'Pending', 'Partial', 'Refunded', 'Cancelled'],
      default: 'Paid',
    },
    referenceNumber: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
export const PaymentModel = Payment;
