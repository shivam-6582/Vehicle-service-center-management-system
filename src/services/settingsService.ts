import { ApiClient } from './api';

export interface WorkshopSettings {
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

export class SettingsService {
  static async getSettings(): Promise<{ success: boolean; settings: WorkshopSettings }> {
    return ApiClient.get('/settings');
  }

  static async updateSettings(data: Partial<WorkshopSettings>): Promise<{ success: boolean; settings: WorkshopSettings; message: string }> {
    return ApiClient.put('/settings', data);
  }

  static async getEmailTemplates(): Promise<{ success: boolean; templates: Array<{ name: string; html: string }> }> {
    return ApiClient.get('/settings/email-templates');
  }

  static async sendTestEmail(templateName: string, recipientEmail: string): Promise<{ success: boolean; message: string }> {
    return ApiClient.post('/settings/send-test-email', { templateName, recipientEmail });
  }
}
