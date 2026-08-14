import React, { useState, useEffect } from 'react';
import {
  FileText,
  CreditCard,
  Plus,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Printer,
  Eye,
  RefreshCw,
  Smartphone,
  Wallet,
  Building2,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { invoiceService } from '../services/invoiceService';
import { paymentService } from '../services/paymentService';
import { InvoiceRecord, PaymentRecord } from '../types';
import { CreateInvoiceModal } from '../components/invoices/CreateInvoiceModal';
import { InvoicePDFModal } from '../components/invoices/InvoicePDFModal';
import { RecordPaymentModal } from '../components/payments/RecordPaymentModal';

export const Billing: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [activeTab, setActiveTab] = useState<'invoices' | 'payments'>('invoices');
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All');

  // Modals
  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<InvoiceRecord | null>(null);
  const [payingInvoice, setPayingInvoice] = useState<InvoiceRecord | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      const [invRes, payRes] = await Promise.all([invoiceService.getAll(), paymentService.getAll()]);
      if (invRes.invoices) setInvoices(invRes.invoices);
      if (payRes.payments) setPayments(payRes.payments);
    } catch (err) {
      console.error('Failed fetching billing records:', err);
    } font: {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered Invoices
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.vehicleDetails.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.vehicleDetails.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.vehicleDetails.licensePlate.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || inv.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Payments
  const filteredPayments = payments.filter((pay) => {
    const matchesSearch =
      pay.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pay.referenceNumber && pay.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesMethod = paymentMethodFilter === 'All' || pay.paymentMethod === paymentMethodFilter;
    return matchesSearch && matchesMethod;
  });

  // KPI calculations
  const totalRevenueCollected = payments.reduce((acc, p) => acc + (p.status === 'Paid' ? p.amount : 0), 0);
  const totalOutstandingBalance = invoices.reduce((acc, i) => acc + i.balanceDue, 0);
  const totalInvoicesCount = invoices.length;
  const paidInvoicesCount = invoices.filter((i) => i.paymentStatus === 'Paid').length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg font-bold text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" /> {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600/10 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-500/20">
              Module Phase 5
            </span>
            <span className="text-xs text-slate-400">• Commercial Billing & Invoicing Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
            Billing, Invoices & Payments
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated tax invoice calculation, inventory deduction, multi-channel payment reconciliation, and receipts
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsCreateInvoiceOpen(true)}
          >
            Create Tax Invoice
          </Button>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue Collected</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                ₹{totalRevenueCollected.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outstanding Receivables</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                ₹{totalOutstandingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 bg-amber-600/10 text-amber-600 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Invoices Issued</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">{totalInvoicesCount}</p>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Paid Invoices Rate</p>
              <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">
                {totalInvoicesCount > 0 ? Math.round((paidInvoicesCount / totalInvoicesCount) * 100) : 0}%
              </p>
            </div>
            <div className="p-3 bg-purple-600/10 text-purple-600 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Controls Header */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Navigation Tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('invoices')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'invoices'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Invoices Catalog ({invoices.length})
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'payments'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" /> Transactions History ({payments.length})
            </button>
          </div>

          <button
            onClick={fetchBillingData}
            className="p-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Records
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder={
                activeTab === 'invoices'
                  ? 'Search by Invoice #, Customer Name, Booking ID, Vehicle Plate...'
                  : 'Search by Transaction ID, Invoice #, Customer Name, Reference...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {activeTab === 'invoices' && (
            <div className="w-full md:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Payment Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="w-full md:w-48">
              <select
                value={paymentMethodFilter}
                onChange={(e) => setPaymentMethodFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Payment Methods</option>
                <option value="UPI">UPI / GPay</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card POS</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Wallet">Wallet</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'invoices' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Invoice & Ref Booking</th>
                  <th className="p-3">Customer Details</th>
                  <th className="p-3">Vehicle Details</th>
                  <th className="p-3">Invoice Date</th>
                  <th className="p-3 text-right">Grand Total</th>
                  <th className="p-3 text-right">Balance Due</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredInvoices.map((inv) => {
                  const id = inv._id || inv.id!;
                  const isPaid = inv.paymentStatus === 'Paid';

                  return (
                    <tr key={id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3">
                        <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 block">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Work Order: {inv.bookingId}</span>
                      </td>

                      <td className="p-3">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{inv.customerName}</p>
                        <p className="text-[11px] text-slate-400">{inv.customerPhone}</p>
                      </td>

                      <td className="p-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {inv.vehicleDetails.make} {inv.vehicleDetails.model}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400 uppercase">
                          {inv.vehicleDetails.licensePlate}
                        </span>
                      </td>

                      <td className="p-3 text-slate-500 font-mono">{inv.invoiceDate}</td>

                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        ₹{inv.grandTotal.toFixed(2)}
                      </td>

                      <td
                        className={`p-3 text-right font-mono font-bold ${
                          inv.balanceDue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                        }`}
                      >
                        ₹{inv.balanceDue.toFixed(2)}
                      </td>

                      <td className="p-3 text-center">
                        <Badge variant={isPaid ? 'success' : inv.paymentStatus === 'Partial' ? 'info' : 'warning'}>
                          {inv.paymentStatus}
                        </Badge>
                      </td>

                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setViewingInvoice(inv)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View / Print Tax Invoice PDF"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {!isPaid && (
                            <button
                              onClick={() => setPayingInvoice(inv)}
                              className="px-2 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold hover:bg-emerald-700 transition-colors"
                              title="Record Payment"
                            >
                              Pay
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400 italic">
                      No tax invoices matching search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Transactions Log Tab */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Txn ID & Ref</th>
                  <th className="p-3">Invoice Number</th>
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Payment Method</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Amount Paid</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredPayments.map((pay) => {
                  const id = pay._id || pay.id!;

                  return (
                    <tr key={id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3">
                        <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 block">
                          {pay.transactionId}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{pay.referenceNumber || 'N/A'}</span>
                      </td>

                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {pay.invoiceNumber}
                      </td>

                      <td className="p-3">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{pay.customerName}</p>
                        <p className="text-[10px] text-slate-400">{pay.customerEmail}</p>
                      </td>

                      <td className="p-3">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                          {pay.paymentMethod === 'UPI' && <Smartphone className="w-3.5 h-3.5 text-blue-600" />}
                          {pay.paymentMethod === 'Cash' && <DollarSign className="w-3.5 h-3.5 text-emerald-600" />}
                          {pay.paymentMethod === 'Card' && <CreditCard className="w-3.5 h-3.5 text-purple-600" />}
                          {pay.paymentMethod === 'Net Banking' && <Building2 className="w-3.5 h-3.5 text-amber-600" />}
                          {pay.paymentMethod === 'Wallet' && <Wallet className="w-3.5 h-3.5 text-indigo-600" />}
                          {pay.paymentMethod}
                        </span>
                      </td>

                      <td className="p-3 font-mono text-slate-500">{pay.paymentDate}</td>

                      <td className="p-3 text-right font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                        ₹{pay.amount.toFixed(2)}
                      </td>

                      <td className="p-3 text-center">
                        <Badge variant="success">PAID</Badge>
                      </td>
                    </tr>
                  );
                })}

                {filteredPayments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      No payment transactions recorded matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      <CreateInvoiceModal
        isOpen={isCreateInvoiceOpen}
        onClose={() => setIsCreateInvoiceOpen(false)}
        onSuccess={() => {
          showToast('Tax invoice generated & stock levels updated!');
          fetchBillingData();
        }}
      />

      {/* PDF Printable Invoice Modal */}
      <InvoicePDFModal
        isOpen={!!viewingInvoice}
        invoice={viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        onOpenRecordPayment={() => {
          const target = viewingInvoice;
          setViewingInvoice(null);
          setPayingInvoice(target);
        }}
      />

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={!!payingInvoice}
        invoice={payingInvoice}
        onClose={() => setPayingInvoice(null)}
        onSuccess={() => {
          showToast('Payment recorded successfully & booking updated!');
          fetchBillingData();
        }}
      />
    </div>
  );
};
