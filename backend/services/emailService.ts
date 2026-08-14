export interface EmailData {
  customerName?: string;
  bookingId?: string;
  vehicleInfo?: string;
  serviceDate?: string;
  invoiceId?: string;
  amount?: string;
  paymentMethod?: string;
  resetUrl?: string;
  workshopName?: string;
}

export class EmailService {
  static getTemplateHtml(templateType: string, data: EmailData = {}): string {
    const workshopName = data.workshopName || 'AutoCare Pro Workshop';
    const customerName = data.customerName || 'Valued Customer';
    const dateStr = data.serviceDate || new Date().toLocaleDateString('en-US', { dateStyle: 'medium' });

    const header = `
      <div style="background-color: #287094; padding: 24px; text-align: center; border-top-left-radius: 12px; border-top-right-radius: 12px;">
        <h1 style="color: #ffffff; margin: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 700; tracking-tight: -0.5px;">
          ${workshopName}
        </h1>
        <p style="color: #D4D4CE; margin: 4px 0 0 0; font-size: 12px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          Enterprise Vehicle Service Center Management
        </p>
      </div>
    `;

    const footer = `
      <div style="background-color: #F6F6F6; padding: 20px; text-align: center; border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; border-top: 1px solid #D4D4CE;">
        <p style="margin: 0; font-size: 11px; color: #023246; font-weight: 600;">${workshopName} Service Center</p>
        <p style="margin: 4px 0 0 0; font-size: 11px; color: #287094;">100 Industrial Parkway, San Jose, CA 95112 | Support: +1 (555) 019-2834</p>
        <p style="margin: 8px 0 0 0; font-size: 10px; color: #888888;">This is an automated operational notification. Please do not reply directly to this email.</p>
      </div>
    `;

    let content = '';

    switch (templateType) {
      case 'Welcome Email':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Welcome to ${workshopName}, ${customerName}!</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Your account has been successfully provisioned. You can now track service orders, manage registered vehicles, request appointments, and view itemized invoices directly from your customer portal.</p>
          <div style="background-color: #F6F6F6; border-left: 4px solid #287094; padding: 14px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; font-size: 13px; font-weight: 600; color: #023246;">Account Email: <span style="font-weight: 400; color: #287094;">${data.customerName || 'User'}</span></p>
            <p style="margin: 6px 0 0 0; font-size: 13px; font-weight: 600; color: #023246;">Status: <span style="color: #10B981; font-weight: 700;">Verified & Active</span></p>
          </div>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">If you have any questions or need assistance with your vehicle, our team is always ready to assist.</p>
        `;
        break;

      case 'Booking Confirmation':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Service Appointment Received</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Dear ${customerName}, we have received your service booking request. Our service manager is reviewing slot availability and technician assignments.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px;">
            <tr style="background-color: #F6F6F6; border-bottom: 1px solid #D4D4CE;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Booking Ref #</td>
              <td style="padding: 10px; color: #287094; font-weight: 700;">${data.bookingId || 'BK-9041'}</td>
            </tr>
            <tr style="border-bottom: 1px solid #D4D4CE;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Vehicle</td>
              <td style="padding: 10px; color: #023246;">${data.vehicleInfo || '2023 Tesla Model S'}</td>
            </tr>
            <tr style="background-color: #F6F6F6;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Scheduled Date</td>
              <td style="padding: 10px; color: #023246;">${dateStr}</td>
            </tr>
          </table>
        `;
        break;

      case 'Booking Approved':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Service Appointment Confirmed!</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Good news ${customerName}! Your service appointment has been officially approved and assigned to our master technician bay.</p>
          <div style="background-color: #ECFDF5; border: 1px solid #10B981; padding: 16px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; font-weight: 700; color: #065F46;">Appointment Confirmed for ${dateStr}</p>
            <p style="margin: 6px 0 0 0; font-size: 12px; color: #047857;">Please bring your vehicle to Bay 2 drop-off area between 8:00 AM and 9:00 AM.</p>
          </div>
        `;
        break;

      case 'Vehicle Ready':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Your Vehicle is Ready for Pickup!</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Hello ${customerName}, all requested inspection, maintenance, and replacement items for your <strong>${data.vehicleInfo || 'vehicle'}</strong> have been completed and quality-inspected.</p>
          <div style="background-color: #EFF6FF; border: 1px solid #287094; padding: 16px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 13px; font-weight: 700; color: #023246;">Pickup Bay Location: Main Service Center Reception</p>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #287094;">Operating Hours: Mon-Sat 8:00 AM - 6:00 PM</p>
          </div>
        `;
        break;

      case 'Invoice Generated':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">New Tax Invoice Issued</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Dear ${customerName}, an official itemized invoice has been generated for your service order.</p>
          <div style="background-color: #F6F6F6; border: 1px solid #D4D4CE; padding: 16px; border-radius: 8px; margin: 20px 0;">
            <div style="display: flex; justify-style: space-between; font-size: 13px; font-weight: 700; color: #023246;">
              <span>Invoice Ref: ${data.invoiceId || 'INV-2024-089'}</span>
              <span style="color: #287094;">Amount Due: ${data.amount || '₹245.00'}</span>
            </div>
            <p style="margin: 10px 0 0 0; font-size: 12px; color: #555555;">Includes parts, labor charges, GST, and comprehensive multi-point inspection report.</p>
          </div>
        `;
        break;

      case 'Payment Receipt':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Official Payment Receipt</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">Thank you ${customerName}! We have received your payment. Your invoice status is now marked as Paid in Full.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px;">
            <tr style="background-color: #F6F6F6; border-bottom: 1px solid #D4D4CE;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Transaction Amount</td>
              <td style="padding: 10px; color: #10B981; font-weight: 700;">${data.amount || '₹245.00'}</td>
            </tr>
            <tr style="border-bottom: 1px solid #D4D4CE;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Payment Method</td>
              <td style="padding: 10px; color: #023246;">${data.paymentMethod || 'Credit Card (ending 4242)'}</td>
            </tr>
            <tr style="background-color: #F6F6F6;">
              <td style="padding: 10px; font-weight: 700; color: #023246;">Transaction Date</td>
              <td style="padding: 10px; color: #023246;">${dateStr}</td>
            </tr>
          </table>
        `;
        break;

      case 'Password Reset':
        content = `
          <h2 style="color: #023246; font-size: 18px; font-weight: 700; margin-top: 0;">Password Reset Authorization</h2>
          <p style="color: #023246; font-size: 14px; line-height: 1.6;">We received a request to reset your password for your ${workshopName} account.</p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${data.resetUrl || '#'}" style="background-color: #287094; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; font-size: 14px; display: inline-block;">
              Reset Account Password
            </a>
          </div>
          <p style="color: #666666; font-size: 12px; line-height: 1.5;">If you did not initiate this request, you can safely ignore this email. The link will expire in 1 hour.</p>
        `;
        break;

      default:
        content = `<p style="color: #023246; font-size: 14px;">Notification update from ${workshopName}.</p>`;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${templateType} - ${workshopName}</title>
        </head>
        <body style="margin: 0; padding: 20px; background-color: #E2ECE9; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #D4D4CE;">
            ${header}
            <div style="padding: 32px 28px;">
              ${content}
            </div>
            ${footer}
          </div>
        </body>
      </html>
    `;
  }

  static async sendEmail(to: string, subject: string, htmlTemplate: string): Promise<boolean> {
    console.log(`[EmailService] Simulated dispatch to ${to} | Subject: ${subject}`);
    return true;
  }
}
