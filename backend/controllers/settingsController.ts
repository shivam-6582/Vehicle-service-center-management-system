import { Request, Response } from 'express';
import { WorkshopSettingsModel } from '../models/WorkshopSettings.js';
import { isMongoConnected } from '../config/db.js';
import { EmailService } from '../services/emailService.js';

let memorySettings = {
  workshopName: 'AutoCare Pro Workshop',
  workshopLogo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=200&q=80',
  gstNumber: '29ABCDE1234F1Z5',
  businessRegNumber: 'REG-2024-884920',
  phone: '+1 (555) 019-2834',
  email: 'contact@autocarepro.com',
  address: '100 Industrial Parkway, Suite 400, San Jose, CA 95112',
  website: 'https://autocarepro.com',
  workingHours: 'Mon-Sat: 8:00 AM - 6:00 PM',
  currency: 'INR',
  timezone: 'America/Los_Angeles',
  invoicePrefix: 'INV-',
  invoiceFooter: 'Thank you for choosing AutoCare Pro. Quality service guaranteed for 6 months or 6,000 miles.',
  defaultGstPercent: 8.0,
  hourlyLaborRate: 135.0,
  themePreference: 'light',
};

export const getSettings = async (req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      let doc = await WorkshopSettingsModel.findOne();
      if (!doc) {
        doc = await WorkshopSettingsModel.create(memorySettings);
      }
      return res.json({ success: true, settings: doc });
    }
    return res.json({ success: true, settings: memorySettings });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Error fetching settings' });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const updateData = req.body;
    if (isMongoConnected) {
      let doc = await WorkshopSettingsModel.findOne();
      if (!doc) {
        doc = new WorkshopSettingsModel(updateData);
      } else {
        Object.assign(doc, updateData);
      }
      await doc.save();
      memorySettings = { ...memorySettings, ...doc.toObject() };
      return res.json({ success: true, settings: doc, message: 'Settings updated successfully' });
    } else {
      memorySettings = { ...memorySettings, ...updateData };
      return res.json({ success: true, settings: memorySettings, message: 'Settings updated successfully' });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Error updating settings' });
  }
};

export const getEmailTemplates = async (req: Request, res: Response) => {
  try {
    const templateNames = [
      'Welcome Email',
      'Booking Confirmation',
      'Booking Approved',
      'Vehicle Ready',
      'Invoice Generated',
      'Payment Receipt',
      'Password Reset',
    ];

    const templates = templateNames.map((name) => ({
      name,
      html: EmailService.getTemplateHtml(name, {
        customerName: 'Alex Mercer',
        bookingId: 'BK-8092',
        vehicleInfo: '2023 Tesla Model S (VIN: 5YJSA1E27MF123456)',
        serviceDate: 'October 24, 2026',
        invoiceId: 'INV-2024-882',
        amount: '₹340.00',
        paymentMethod: 'Visa ending 8812',
        resetUrl: 'https://autocarepro.com/reset-password?token=sample123',
        workshopName: memorySettings.workshopName,
      }),
    }));

    return res.json({ success: true, templates });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendTestEmail = async (req: Request, res: Response) => {
  try {
    const { templateName, recipientEmail } = req.body;
    const html = EmailService.getTemplateHtml(templateName || 'Welcome Email', {
      customerName: 'Alex Mercer',
      workshopName: memorySettings.workshopName,
    });
    await EmailService.sendEmail(
      recipientEmail || 'test@autocarepro.com',
      `Test Dispatch: ${templateName}`,
      html
    );
    return res.json({
      success: true,
      message: `Test email (${templateName}) dispatched successfully to ${recipientEmail || 'test@autocarepro.com'}`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
