export const BOOKING_STATUSES = [
  'Pending',
  'Approved',
  'Inspection Started',
  'Inspection Completed',
  'In Progress',
  'Ready For Billing',
  'Ready For Pickup',
  'Completed',
  'Cancelled',
  'Rejected',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const ALLOWED_INVOICE_STATUSES = [
  'Pending',
  'Approved',
  'Inspection Started',
  'Inspection Completed',
  'In Progress',
  'Ready For Billing',
  'Ready For Pickup',
  'Completed',
] as const;

export type AllowedInvoiceStatus = (typeof ALLOWED_INVOICE_STATUSES)[number];

export function isBookingEligibleForInvoicing(status?: string): boolean {
  if (!status) return false;
  const cleanStatus = status.trim();
  if (cleanStatus === 'Cancelled' || cleanStatus === 'Rejected') return false;
  return (ALLOWED_INVOICE_STATUSES as readonly string[]).includes(cleanStatus);
}

