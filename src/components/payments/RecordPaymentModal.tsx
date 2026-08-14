import React, { useState } from 'react';
import { X, DollarSign, CreditCard, Smartphone, Building2, Wallet, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { paymentService } from '../../services/paymentService';
import { InvoiceRecord, PaymentMethod } from '../../types';

interface RecordPaymentModalProps {
  invoice: InvoiceRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onSuccess,
}) => {
  if (!isOpen || !invoice) return null;

  const [amount, setAmount] = useState(String(invoice.balanceDue || invoice.grandTotal));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMessage('Please enter a valid payment amount');
      return;
    }

    if (numAmount > invoice.balanceDue + 0.01) {
      setErrorMessage(`Payment amount cannot exceed remaining balance of ₹${invoice.balanceDue.toFixed(2)}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await paymentService.create({
        invoiceId: invoice._id || invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        amount: numAmount,
        paymentMethod,
        referenceNumber,
        notes,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMessage(res.message || 'Failed to record payment');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error communicating with payment gateway');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Record Customer Payment
            </h3>
            <p className="text-[11px] text-slate-400">Invoice: {invoice.invoiceNumber}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-bold">
            {errorMessage}
          </div>
        )}

        {/* Invoice Summary Card */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-500">Customer:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">{invoice.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Invoice Total:</span>
            <span className="font-mono font-bold">₹{invoice.grandTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-blue-600 dark:text-blue-400 font-bold">
            <span>Balance Due:</span>
            <span className="font-mono">₹{invoice.balanceDue.toFixed(2)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Payment Method Options */}
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1.5">
              Select Payment Method *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Cash', 'Card', 'Net Banking', 'Wallet'] as PaymentMethod[]).map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    paymentMethod === method
                      ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  {method === 'UPI' && <Smartphone className="w-4 h-4" />}
                  {method === 'Cash' && <DollarSign className="w-4 h-4" />}
                  {method === 'Card' && <CreditCard className="w-4 h-4" />}
                  {method === 'Net Banking' && <Building2 className="w-4 h-4" />}
                  {method === 'Wallet' && <Wallet className="w-4 h-4" />}
                  <span className="text-[10px]">{method}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Payment Amount (₹) *
            </label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              max={invoice.balanceDue}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Transaction / Reference Number
            </label>
            <Input
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              placeholder="e.g. UPI/7839210928 or POS Ref"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Notes / Reception Remarks
            </label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid in cash at reception counter"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Processing Payment...' : 'Confirm Payment Record'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
