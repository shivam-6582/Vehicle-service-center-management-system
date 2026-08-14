import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Trash2, Calculator, Wrench, Package, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { SearchableDropdown, SearchableOption } from '../ui/SearchableDropdown';
import { inventoryService } from '../../services/inventoryService';
import { bookingService } from '../../services/bookingService';
import { invoiceService } from '../../services/invoiceService';
import { BookingRecord, InventoryItem } from '../../types';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultBooking?: BookingRecord | null;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultBooking = null,
}) => {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inventoryParts, setInventoryParts] = useState<InventoryItem[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(defaultBooking);

  // Form Fields
  const [serviceDate, setServiceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [repairSummary, setRepairSummary] = useState('');
  const [workPerformedInput, setWorkPerformedInput] = useState('Full Inspection & Diagnostics, Oil Filter Swap');
  const [recommendationsInput, setRecommendationsInput] = useState('Check brake pad wear in 5,000 km');

  // Labor & Additional Charges
  const [laborHours, setLaborHours] = useState('2');
  const [hourlyRate, setHourlyRate] = useState('120');
  const [serviceCharges, setServiceCharges] = useState('25');
  const [additionalCharges, setAdditionalCharges] = useState('0');

  // Selected Parts
  const [selectedParts, setSelectedParts] = useState<
    Array<{ partId: string; description: string; quantity: number; unitPrice: number; discount: number }>
  >([]);

  // Taxes & Discounts
  const [discountTotal, setDiscountTotal] = useState('0');
  const [taxRate, setTaxRate] = useState('18');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadInitialData();
      if (defaultBooking) {
        setSelectedBooking(defaultBooking);
        setRepairSummary(`Completed ${defaultBooking.serviceType} for ${defaultBooking.vehicleDetails.make} ${defaultBooking.vehicleDetails.model}`);
      }
    }
  }, [isOpen, defaultBooking]);

  useEffect(() => {
    const handleRefresh = () => {
      if (isOpen) loadInitialData();
    };
    window.addEventListener('bookingStatusUpdated', handleRefresh);
    window.addEventListener('bookingUpdated', handleRefresh);
    return () => {
      window.removeEventListener('bookingStatusUpdated', handleRefresh);
      window.removeEventListener('bookingUpdated', handleRefresh);
    };
  }, [isOpen]);

  const loadInitialData = async () => {
    try {
      const [bookingRes, invRes] = await Promise.all([bookingService.getAll(), inventoryService.getAll()]);
      if (bookingRes.bookings) setBookings(bookingRes.bookings);
      if (invRes.items) setInventoryParts(invRes.items);
    } catch (err) {
      console.error('Failed loading invoice creation data:', err);
    }
  };

  const displayBookings = bookings.filter((b) =>
    b.eligibleForInvoicing !== undefined
      ? b.eligibleForInvoicing
      : b.status !== 'Cancelled' && b.status !== 'Rejected'
  );

  const searchableOptions: SearchableOption[] = useMemo(() => {
    return displayBookings.map((b) => {
      const plate = b.vehicleDetails?.licensePlate || '';
      const vName = b.vehicleDetails ? `${b.vehicleDetails.make} ${b.vehicleDetails.model}` : '';
      const dateStr = b.preferredDate || (b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
      const phone = b.customerPhone || '';
      return {
        id: b.bookingId,
        title: b.bookingId,
        subtitle: b.customerName,
        plate,
        vehicleName: vName,
        status: b.status,
        date: dateStr,
        phone,
        rawText: `${b.bookingId} ${b.customerName} ${phone} ${plate} ${vName} ${b.status} ${b.serviceType || ''}`,
      };
    });
  }, [displayBookings]);

  const handleSelectBookingChange = (bookingId: string) => {
    const b = bookings.find((x) => x.bookingId === bookingId) || null;
    setSelectedBooking(b);
    if (b) {
      setRepairSummary(`Completed ${b.serviceType} for ${b.vehicleDetails.make} ${b.vehicleDetails.model}`);
      setWorkPerformedInput(`Comprehensive ${b.serviceType} and diagnostic safety checks.`);
      if (b.estimatedCost && b.estimatedCost > 0) {
        setHourlyRate(String(Math.round(b.estimatedCost * 0.4)));
        setServiceCharges(String(Math.round(b.estimatedCost * 0.1)));
      }
    }
  };

  const handleAddPartLine = () => {
    if (inventoryParts.length === 0) return;
    const first = inventoryParts[0];
    const firstId = first._id || first.id!;
    setSelectedParts((prev) => [
      ...prev,
      {
        partId: firstId,
        description: first.partName,
        quantity: 1,
        unitPrice: first.sellingPrice,
        discount: 0,
      },
    ]);
  };

  const handleUpdatePartLine = (index: number, field: string, val: any) => {
    setSelectedParts((prev) => {
      const copy = [...prev];
      if (field === 'partId') {
        const item = inventoryParts.find((x) => (x._id || x.id) === val);
        if (item) {
          copy[index] = {
            ...copy[index],
            partId: val,
            description: item.partName,
            unitPrice: item.sellingPrice,
          };
        }
      } else {
        copy[index] = { ...copy[index], [field]: val };
      }
      return copy;
    });
  };

  const handleRemovePartLine = (index: number) => {
    setSelectedParts((prev) => prev.filter((_, i) => i !== index));
  };

  // Calculations
  const calculatedLaborTotal =
    (Number(laborHours) || 0) * (Number(hourlyRate) || 0) +
    (Number(serviceCharges) || 0) +
    (Number(additionalCharges) || 0);

  const partsSubtotal = selectedParts.reduce(
    (acc, p) => acc + (p.quantity * p.unitPrice - (p.discount || 0)),
    0
  );

  const subtotal = calculatedLaborTotal + partsSubtotal;
  const numDiscount = Number(discountTotal) || 0;
  const taxableAmount = Math.max(0, subtotal - numDiscount);
  const numTaxRate = Number(taxRate) || 0;
  const taxAmount = (taxableAmount * numTaxRate) / 100;
  const grandTotal = taxableAmount + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedBooking) {
      setErrorMessage('Please select an eligible service booking');
      return;
    }

    if (selectedBooking.eligibleForInvoicing === false) {
      setErrorMessage(
        `Invoice generation failed: Booking ${selectedBooking.bookingId} is currently in '${selectedBooking.status}' status. Invoices can only be created for bookings in 'Ready For Billing', 'Ready For Pickup', or 'Inspection Completed' status.`
      );
      return;
    }

    // Validate stock levels
    for (const p of selectedParts) {
      const inv = inventoryParts.find((x) => (x._id || x.id) === p.partId);
      if (inv && inv.availableQuantity < p.quantity) {
        setErrorMessage(
          `Stock error: ${inv.partName} only has ${inv.availableQuantity} available in stock.`
        );
        return;
      }
    }

    setIsSubmitting(true);

    const payload = {
      bookingId: selectedBooking.bookingId,
      customerName: selectedBooking.customerName,
      customerEmail: selectedBooking.customerEmail,
      customerPhone: selectedBooking.customerPhone,
      vehicleDetails: selectedBooking.vehicleDetails,
      serviceDate,
      repairSummary: repairSummary || `Completed ${selectedBooking.serviceType}`,
      workPerformed: workPerformedInput.split(',').map((s) => s.trim()).filter(Boolean),
      recommendations: recommendationsInput.split(',').map((s) => s.trim()).filter(Boolean),
      laborDetails: {
        laborHours: Number(laborHours) || 0,
        hourlyRate: Number(hourlyRate) || 0,
        serviceCharges: Number(serviceCharges) || 0,
        additionalCharges: Number(additionalCharges) || 0,
        laborTotal: calculatedLaborTotal,
      },
      partsUsed: selectedParts,
      discountTotal: numDiscount,
      taxRate: numTaxRate,
    };

    try {
      const res = await invoiceService.create(payload);
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMessage(res.message || 'Failed to create invoice');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error generating invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Generate Commercial Workshop Invoice
              </h3>
              <p className="text-[11px] text-slate-400">
                Itemize labor, add spare parts from inventory with automated stock deduction, and compute GST
              </p>
            </div>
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

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Select Booking */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                Select Service Appointment *
              </label>
              <SearchableDropdown
                options={searchableOptions}
                value={selectedBooking?.bookingId || ''}
                onChange={handleSelectBookingChange}
                placeholder="Search by ID, Customer, Plate, Phone, Vehicle..."
                emptyMessage="No eligible bookings found (Status must be Ready For Billing, Inspection Completed, or Ready For Pickup)."
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Service Completion Date</label>
              <Input type="date" value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} />
            </div>
          </div>

          {/* Customer & Vehicle Info Preview */}
          {selectedBooking && (
            <div className="p-3 bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 rounded-xl grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[9px]">Customer Details</p>
                <p className="font-bold text-slate-900 dark:text-slate-100">{selectedBooking.customerName}</p>
                <p className="text-slate-500">{selectedBooking.customerPhone} • {selectedBooking.customerEmail}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[9px]">Vehicle & Complaint</p>
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  {selectedBooking.vehicleDetails.year} {selectedBooking.vehicleDetails.make} {selectedBooking.vehicleDetails.model} ({selectedBooking.vehicleDetails.licensePlate})
                </p>
                <p className="text-slate-500 truncate">{selectedBooking.complaint}</p>
              </div>
            </div>
          )}

          {/* Repair Summary & Recommendations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Repair Summary</label>
              <Input
                value={repairSummary}
                onChange={(e) => setRepairSummary(e.target.value)}
                placeholder="Overview of repairs completed"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Work Performed (Comma separated)</label>
              <Input
                value={workPerformedInput}
                onChange={(e) => setWorkPerformedInput(e.target.value)}
                placeholder="Brake rotor skimming, Fluid flush..."
              />
            </div>
          </div>

          {/* Labor Charges Section */}
          <div className="p-4 bg-slate-50/60 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-xs">
              <Wrench className="w-4 h-4 text-blue-600" /> Labor Charges & Service Fees
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Labor Hours</label>
                <Input type="number" step="0.5" min="0" value={laborHours} onChange={(e) => setLaborHours(e.target.value)} />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Hourly Rate (₹)</label>
                <Input type="number" step="5" min="0" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Service Fee (₹)</label>
                <Input type="number" min="0" value={serviceCharges} onChange={(e) => setServiceCharges(e.target.value)} />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Additional (₹)</label>
                <Input type="number" min="0" value={additionalCharges} onChange={(e) => setAdditionalCharges(e.target.value)} />
              </div>
            </div>
            <div className="text-right font-bold text-blue-600 dark:text-blue-400">
              Labor Total: ₹{calculatedLaborTotal.toFixed(2)}
            </div>
          </div>

          {/* Spare Parts Used Section */}
          <div className="p-4 bg-slate-50/60 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-xs">
                <Package className="w-4 h-4 text-purple-600" /> Spare Parts Installed (Auto Deducts Stock)
              </h4>
              <Button type="button" variant="outline" size="sm" icon={Plus} onClick={handleAddPartLine}>
                Add Part Line
              </Button>
            </div>

            {selectedParts.map((part, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="col-span-5">
                  <select
                    value={part.partId}
                    onChange={(e) => handleUpdatePartLine(idx, 'partId', e.target.value)}
                    className="w-full p-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  >
                    {inventoryParts.map((inv) => {
                      const id = inv._id || inv.id!;
                      return (
                        <option key={id} value={id}>
                          {inv.partName} ({inv.partNumber}) - Stock: {inv.availableQuantity}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min="1"
                    value={part.quantity}
                    onChange={(e) => handleUpdatePartLine(idx, 'quantity', Number(e.target.value) || 1)}
                    placeholder="Qty"
                  />
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={part.unitPrice}
                    onChange={(e) => handleUpdatePartLine(idx, 'unitPrice', Number(e.target.value) || 0)}
                    placeholder="Price"
                  />
                </div>

                <div className="col-span-2 font-mono font-bold text-slate-800 dark:text-slate-200 text-right">
                  ₹{(part.quantity * part.unitPrice - (part.discount || 0)).toFixed(2)}
                </div>

                <div className="col-span-1 text-center">
                  <button
                    type="button"
                    onClick={() => handleRemovePartLine(idx)}
                    className="text-rose-500 hover:text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {selectedParts.length === 0 && (
              <p className="text-[11px] text-slate-400 italic text-center py-2">
                No spare parts added to this invoice. Click "Add Part Line" if replacement parts were installed.
              </p>
            )}
          </div>

          {/* Totals & Tax Calculation Bar */}
          <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Subtotal (Labor + Parts):</span>
              <span className="font-mono font-bold">₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span>Discount Total (₹):</span>
                <input
                  type="number"
                  min="0"
                  value={discountTotal}
                  onChange={(e) => setDiscountTotal(e.target.value)}
                  className="w-20 px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <span>GST Tax Rate (%):</span>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-16 px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300 border-t border-slate-800 pt-2">
              <span>GST Tax Amount ({taxRate}%):</span>
              <span className="font-mono font-bold">₹{taxAmount.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-base font-extrabold text-emerald-400 border-t border-slate-800 pt-2">
              <span>Grand Total Amount:</span>
              <span className="font-mono">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Generating Invoice...' : 'Create Invoice & Update Booking'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
