import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkshopSettings {
  workshopName: string;
  workshopLogo: string;
  gstNumber: string;
  businessRegNumber: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  workingHours: string;
  currency: string;
  timezone: string;
  invoicePrefix: string;
  invoiceFooter: string;
  defaultGstPercent: number;
  hourlyLaborRate: number;
  themePreference: 'light' | 'dark' | 'system';
}

export type IWorkshopSettingsDocument = IWorkshopSettings & Document;

const WorkshopSettingsSchema = new Schema<IWorkshopSettingsDocument>(
  {
    workshopName: { type: String, default: 'AutoCare Pro Workshop' },
    workshopLogo: { type: String, default: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=200&q=80' },
    gstNumber: { type: String, default: '29ABCDE1234F1Z5' },
    businessRegNumber: { type: String, default: 'REG-2024-884920' },
    phone: { type: String, default: '+1 (555) 019-2834' },
    email: { type: String, default: 'contact@autocarepro.com' },
    address: { type: String, default: '100 Industrial Parkway, Suite 400, San Jose, CA 95112' },
    website: { type: String, default: 'https://autocarepro.com' },
    workingHours: { type: String, default: 'Mon-Sat: 8:00 AM - 6:00 PM' },
    currency: { type: String, default: 'INR' },
    timezone: { type: String, default: 'America/Los_Angeles' },
    invoicePrefix: { type: String, default: 'INV-' },
    invoiceFooter: { type: String, default: 'Thank you for choosing AutoCare Pro. Quality service guaranteed for 6 months or 6,000 miles.' },
    defaultGstPercent: { type: Number, default: 8.0 },
    hourlyLaborRate: { type: Number, default: 135.0 },
    themePreference: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
  },
  { timestamps: true }
);

export const WorkshopSettingsModel =
  mongoose.models.WorkshopSettings ||
  mongoose.model<IWorkshopSettingsDocument>('WorkshopSettings', WorkshopSettingsSchema);
