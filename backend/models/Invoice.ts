import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceItem {
  partId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  type: 'Labor' | 'Part' | 'ServiceCharge';
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  bookingId: string;
  bookingRef?: mongoose.Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleDetails: {
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vin?: string;
  };
  serviceDate: string;
  invoiceDate: string;
  repairSummary: string;
  workPerformed: string[];
  recommendations: string[];
  laborDetails: {
    laborHours: number;
    hourlyRate: number;
    serviceCharges: number;
    additionalCharges: number;
    laborTotal: number;
  };
  items: IInvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: 'Pending' | 'Paid' | 'Partial' | 'Refunded' | 'Cancelled';
  paidAmount: number;
  balanceDue: number;
  termsAndConditions: string;
  notes?: string;
  qrCodeUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema({
  partId: { type: Schema.Types.ObjectId, ref: 'Inventory' },
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  type: { type: String, enum: ['Labor', 'Part', 'ServiceCharge'], required: true },
});

const InvoiceSchema: Schema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    bookingId: { type: String, required: true, trim: true },
    bookingRef: { type: Schema.Types.ObjectId, ref: 'Booking' },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    vehicleDetails: {
      make: { type: String, required: true },
      model: { type: String, required: true },
      year: { type: Number, required: true },
      licensePlate: { type: String, required: true },
      vin: { type: String, default: '' },
    },
    serviceDate: { type: String, required: true },
    invoiceDate: { type: String, required: true },
    repairSummary: { type: String, default: 'General vehicle inspection and service maintenance.' },
    workPerformed: [{ type: String }],
    recommendations: [{ type: String }],
    laborDetails: {
      laborHours: { type: Number, default: 0 },
      hourlyRate: { type: Number, default: 0 },
      serviceCharges: { type: Number, default: 0 },
      additionalCharges: { type: Number, default: 0 },
      laborTotal: { type: Number, default: 0 },
    },
    items: [InvoiceItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 18 }, // 18% GST default
    taxAmount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Partial', 'Refunded', 'Cancelled'],
      default: 'Pending',
    },
    paidAmount: { type: Number, default: 0, min: 0 },
    balanceDue: { type: Number, default: 0, min: 0 },
    termsAndConditions: {
      type: String,
      default: 'Payment is due within 7 days of invoice date. Parts warranty valid for 12 months/10,000 km.',
    },
    notes: { type: String, default: '' },
    qrCodeUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
export const InvoiceModel = Invoice;
