import React from 'react';
import { X, Printer, Download, CheckCircle2, QrCode, ShieldCheck, Car, Wrench, FileText } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { InvoiceRecord } from '../../types';

interface InvoicePDFModalProps {
  invoice: InvoiceRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenRecordPayment?: () => void;
}

export const InvoicePDFModal: React.FC<InvoicePDFModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onOpenRecordPayment,
}) => {
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const win = window.open('', '_blank');
    if (!win) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${invoice.invoiceNumber}</title>
          <style>
            @page { size: A4; margin: 20mm; }
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #0F172A; margin: 0; padding: 20px; line-height: 1.4; }
            .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #E2E8F0; border-radius: 12px; }
            .header { display: flex; justify-content: space-between; border-b: 3px solid #2563EB; padding-bottom: 20px; }
            .brand { font-size: 24px; font-weight: 800; color: #1E293B; }
            .brand span { color: #2563EB; }
            .inv-title { text-align: right; }
            .inv-number { font-size: 18px; font-weight: 800; color: #2563EB; }
            .info-grid { display: flex; justify-content: space-between; margin-top: 25px; background: #F8FAFC; padding: 15px; border-radius: 8px; }
            .info-col p { margin: 3px 0; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 25px; }
            th { background: #1E293B; color: #FFFFFF; font-size: 11px; text-transform: uppercase; padding: 10px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
            .summary { margin-top: 20px; text-align: right; }
            .total-row { font-size: 18px; font-weight: 800; color: #059669; }
            .status-stamp { display: inline-block; padding: 6px 16px; border-radius: 20px; font-weight: 800; font-size: 12px; margin-top: 10px; text-transform: uppercase; }
            .status-paid { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
            .status-pending { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; border-t: 1px solid #E2E8F0; padding-top: 20px; font-size: 11px; color: #64748B; }
            .sig { text-align: right; border-top: 1px solid #94A3B8; width: 180px; padding-top: 5px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <div class="header">
              <div>
                <div class="brand">AutoCare<span>.pro</span> Workshop</div>
                <p style="font-size: 12px; color: #64748B; margin: 4px 0;">Commercial Auto Repair & Diagnostics Center</p>
                <p style="font-size: 11px; color: #64748B;">GSTIN: 27AAAAA0000A1Z5 • Phone: +1 (800) 555-CARE</p>
              </div>
              <div class="inv-title">
                <h2 style="margin: 0; color: #1E293B;">TAX INVOICE</h2>
                <div class="inv-number">${invoice.invoiceNumber}</div>
                <p style="font-size: 12px; color: #64748B;">Date: ${invoice.invoiceDate}</p>
                <p style="font-size: 12px; color: #64748B;">Booking ID: ${invoice.bookingId}</p>
              </div>
            </div>

            <div class="info-grid">
              <div class="info-col">
                <p style="font-size: 10px; font-weight: bold; color: #64748B; text-transform: uppercase;">Billed Customer</p>
                <p style="font-weight: bold; font-size: 14px; color: #0F172A;">${invoice.customerName}</p>
                <p>${invoice.customerPhone}</p>
                <p>${invoice.customerEmail}</p>
              </div>
              <div class="info-col" style="text-align: right;">
                <p style="font-size: 10px; font-weight: bold; color: #64748B; text-transform: uppercase;">Vehicle Information</p>
                <p style="font-weight: bold; font-size: 14px; color: #0F172A;">
                  ${invoice.vehicleDetails.year} ${invoice.vehicleDetails.make} ${invoice.vehicleDetails.model}
                </p>
                <p>License Plate: <strong>${invoice.vehicleDetails.licensePlate}</strong></p>
                <p>VIN: ${invoice.vehicleDetails.vin || 'N/A'}</p>
              </div>
            </div>

            <div style="margin-top: 20px; padding: 12px; background: #EFF6FF; border-radius: 8px; border-left: 4px solid #2563EB;">
              <p style="margin: 0; font-size: 12px; font-weight: bold; color: #1E40AF;">Repair Summary:</p>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #1E293B;">${invoice.repairSummary}</p>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th style="text-align: center;">Type</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Unit Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoice.items
                  .map(
                    (item) => `
                  <tr>
                    <td><strong>${item.description}</strong></td>
                    <td style="text-align: center;">${item.type}</td>
                    <td style="text-align: center;">${item.quantity}</td>
                    <td style="text-align: right;">₹${item.unitPrice.toFixed(2)}</td>
                    <td style="text-align: right; font-weight: bold;">₹${item.total.toFixed(2)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>

            <div class="summary">
              <p>Subtotal: <strong>₹${invoice.subtotal.toFixed(2)}</strong></p>
              ${invoice.discountTotal > 0 ? `<p>Discount: -₹${invoice.discountTotal.toFixed(2)}</p>` : ''}
              <p>GST Tax (${invoice.taxRate}%): <strong>₹${invoice.taxAmount.toFixed(2)}</strong></p>
              <p class="total-row">Grand Total: ₹${invoice.grandTotal.toFixed(2)}</p>
              <div class="status-stamp ${invoice.paymentStatus === 'Paid' ? 'status-paid' : 'status-pending'}">
                Payment Status: ${invoice.paymentStatus}
              </div>
            </div>

            <div class="footer">
              <div>
                <p><strong>Terms & Conditions:</strong></p>
                <p>${invoice.termsAndConditions}</p>
              </div>
              <div>
                <br/><br/>
                <div class="sig">Authorized Workshop Manager</div>
              </div>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;

    win.document.write(htmlContent);
    win.document.close();
  };

  const isPaid = invoice.paymentStatus === 'Paid';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full p-6 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header Control Buttons */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-extrabold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded-lg border border-blue-500/20">
              {invoice.invoiceNumber}
            </span>
            <Badge variant={isPaid ? 'success' : 'warning'}>{invoice.paymentStatus}</Badge>
          </div>

          <div className="flex items-center gap-2">
            {!isPaid && onOpenRecordPayment && (
              <Button variant="primary" size="sm" onClick={onOpenRecordPayment}>
                Record Payment
              </Button>
            )}
            <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
              Print
            </Button>
            <Button variant="secondary" size="sm" icon={Download} onClick={handleDownloadPDF}>
              Download PDF
            </Button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Commercial Invoice Layout */}
        <div className="bg-white dark:bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-slate-900 dark:text-slate-100">
          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row justify-between border-b-2 border-blue-600 pb-6 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                  <Car className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                    AutoCare<span className="text-blue-600">.pro</span> Workshop
                  </h1>
                  <p className="text-[11px] text-slate-500">Commercial Automobile Service & Repair ERP</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                100 Enterprise Auto Blvd, Suite 400 • Phone: +1 (800) 555-CARE
                <br />
                GST Registration No: <strong>27AAAAA0000A1Z5</strong>
              </p>
            </div>

            <div className="sm:text-right">
              <h2 className="text-xl font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                TAX INVOICE
              </h2>
              <p className="text-sm font-mono font-bold text-blue-600">{invoice.invoiceNumber}</p>
              <p className="text-xs text-slate-500">Invoice Date: {invoice.invoiceDate}</p>
              <p className="text-xs text-slate-500">Service Date: {invoice.serviceDate}</p>
              <p className="text-xs font-mono text-slate-400">Ref Booking: {invoice.bookingId}</p>
            </div>
          </div>

          {/* Customer & Vehicle Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Billed Customer</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">{invoice.customerName}</p>
              <p className="text-slate-600 dark:text-slate-400">{invoice.customerPhone}</p>
              <p className="text-slate-600 dark:text-slate-400">{invoice.customerEmail}</p>
            </div>

            <div className="sm:text-right">
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Vehicle Details</p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {invoice.vehicleDetails.year} {invoice.vehicleDetails.make} {invoice.vehicleDetails.model}
              </p>
              <p className="text-slate-600 dark:text-slate-400 font-mono">
                License Plate: <strong>{invoice.vehicleDetails.licensePlate}</strong>
              </p>
              {invoice.vehicleDetails.vin && (
                <p className="text-slate-400 font-mono text-[10px]">VIN: {invoice.vehicleDetails.vin}</p>
              )}
            </div>
          </div>

          {/* Repair Summary Callout */}
          <div className="p-3 bg-blue-50/60 dark:bg-blue-950/40 border-l-4 border-blue-600 rounded-r-xl text-xs space-y-1">
            <span className="font-bold text-blue-900 dark:text-blue-300">Repair Summary & Diagnosis:</span>
            <p className="text-slate-700 dark:text-slate-300">{invoice.repairSummary}</p>
          </div>

          {/* Itemized Services & Parts Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-2.5 rounded-l-lg">Item / Work Description</th>
                  <th className="p-2.5 text-center">Type</th>
                  <th className="p-2.5 text-center">Qty</th>
                  <th className="p-2.5 text-right">Unit Price</th>
                  <th className="p-2.5 text-right rounded-r-lg">Total Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {invoice.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                    <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100">{item.description}</td>
                    <td className="p-2.5 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.type}
                      </span>
                    </td>
                    <td className="p-2.5 text-center font-mono">{item.quantity}</td>
                    <td className="p-2.5 text-right font-mono">₹{item.unitPrice.toFixed(2)}</td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                      ₹{item.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Payment Stamp Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            {/* QR Code & Digital Pay Box */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="w-16 h-16 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center shrink-0">
                <QrCode className="w-12 h-12 text-slate-800" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-slate-100">Instant UPI / QR Payment</p>
                <p className="text-[10px] text-slate-500">Scan using any Banking App or GPay/UPI</p>
                <span className="text-[10px] font-mono text-blue-600 font-bold">autocare.pro@upi</span>
              </div>
            </div>

            {/* Calculations Box */}
            <div className="w-full sm:w-64 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span className="font-mono font-bold">₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount:</span>
                  <span className="font-mono">-₹{invoice.discountTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>GST Tax ({invoice.taxRate}%):</span>
                <span className="font-mono font-bold">₹{invoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-blue-600 dark:text-blue-400 border-t border-slate-200 dark:border-slate-800 pt-1">
                <span>Grand Total:</span>
                <span className="font-mono">₹{invoice.grandTotal.toFixed(2)}</span>
              </div>

              {/* Status Stamp */}
              <div className="pt-2">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  Status: {invoice.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Terms & Authorized Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500">
            <div>
              <p className="font-bold text-slate-700 dark:text-slate-300">Terms & Conditions:</p>
              <p>{invoice.termsAndConditions}</p>
            </div>
            <div className="sm:text-right flex flex-col items-end justify-end">
              <div className="w-40 border-b border-slate-400 pb-1 mb-1 text-center font-bold font-serif italic text-slate-800 dark:text-slate-200">
                AutoCare Workshop Mgr
              </div>
              <p className="font-bold text-slate-700 dark:text-slate-300">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
