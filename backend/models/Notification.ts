import mongoose, { Schema, Document } from 'mongoose';

export interface INotification {
  title: string;
  message: string;
  type: 'New Booking' | 'Booking Cancelled' | 'Vehicle Ready' | 'Invoice Generated' | 'Payment Received' | 'Low Stock' | 'Service Completed' | 'System';
  isRead: boolean;
  link?: string;
  recipientRole?: 'Admin' | 'Customer' | 'All';
  recipientEmail?: string;
  createdAt?: Date;
}

export type INotificationDocument = INotification & Document;

const NotificationSchema = new Schema<INotificationDocument>(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'New Booking',
        'Booking Cancelled',
        'Vehicle Ready',
        'Invoice Generated',
        'Payment Received',
        'Low Stock',
        'Service Completed',
        'System',
      ],
      default: 'System',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String, default: '' },
    recipientRole: { type: String, enum: ['Admin', 'Customer', 'All'], default: 'All' },
    recipientEmail: { type: String, default: '' },
  },
  { timestamps: true }
);

export const NotificationModel =
  mongoose.models.Notification ||
  mongoose.model<INotificationDocument>('Notification', NotificationSchema);
