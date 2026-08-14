import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog {
  user: string;
  userRole?: string;
  action: string;
  module: string;
  details?: string;
  ipAddress?: string;
  browser?: string;
  date: string;
  time: string;
}

export type IActivityLogDocument = IActivityLog & Document;

const ActivityLogSchema = new Schema<IActivityLogDocument>(
  {
    user: { type: String, required: true },
    userRole: { type: String, default: 'Admin' },
    action: { type: String, required: true },
    module: { type: String, required: true },
    details: { type: String, default: '' },
    ipAddress: { type: String, default: '127.0.0.1' },
    browser: { type: String, default: 'Chrome / macOS' },
    date: { type: String, required: true },
    time: { type: String, required: true },
  },
  { timestamps: true }
);

export const ActivityLogModel =
  mongoose.models.ActivityLog ||
  mongoose.model<IActivityLogDocument>('ActivityLog', ActivityLogSchema);
