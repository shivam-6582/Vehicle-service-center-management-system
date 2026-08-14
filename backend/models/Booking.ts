import mongoose, { Schema, Document } from 'mongoose';
import { BOOKING_STATUSES, BookingStatus } from '../config/businessRules.js';

export type { BookingStatus };
export { BOOKING_STATUSES };

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Emergency';

export interface ITimelineEvent {
  status: BookingStatus;
  description: string;
  updatedBy: string;
  timestamp: string;
}

export interface IInternalNote {
  id?: string;
  note: string;
  author: string;
  timestamp: string;
}

export interface IBooking {
  bookingId: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleId?: string;
  vehicleDetails: {
    licensePlate: string;
    make: string;
    model: string;
    year: number;
    vehicleType?: string;
  };
  serviceType: string;
  preferredDate: string;
  timeSlot: string;
  complaint: string;
  images?: string[];
  status: BookingStatus;
  priority: PriorityLevel;
  estimatedCost: number;
  finalCost?: number;
  estimatedCompletion?: string;
  assignedAdmin?: string;
  timeline: ITimelineEvent[];
  internalNotes?: IInternalNote[];
  customerNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IBookingDocument = IBooking & Document;

const TimelineSchema = new Schema<ITimelineEvent>(
  {
    status: { type: String, required: true },
    description: { type: String, required: true },
    updatedBy: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false }
);

const InternalNoteSchema = new Schema<IInternalNote>(
  {
    id: { type: String, default: () => `note_${Date.now()}` },
    note: { type: String, required: true },
    author: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false }
);

const BookingSchema = new Schema<IBookingDocument>(
  {
    bookingId: { type: String, required: true, unique: true },
    customerId: { type: String, default: '' },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    vehicleId: { type: String, default: '' },
    vehicleDetails: {
      licensePlate: { type: String, required: true, uppercase: true },
      make: { type: String, required: true },
      model: { type: String, required: true },
      year: { type: Number, required: true },
      vehicleType: { type: String, default: 'Sedan' },
    },
    serviceType: { type: String, required: true },
    preferredDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    complaint: { type: String, required: true, minlength: 20, maxlength: 1000 },
    images: [{ type: String }],
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Emergency'],
      default: 'Medium',
    },
    estimatedCost: { type: Number, default: 150 },
    finalCost: { type: Number, default: 0 },
    estimatedCompletion: { type: String, default: '' },
    assignedAdmin: { type: String, default: 'Unassigned' },
    timeline: [TimelineSchema],
    internalNotes: [InternalNoteSchema],
    customerNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const BookingModel =
  mongoose.models.Booking || mongoose.model<IBookingDocument>('Booking', BookingSchema);
