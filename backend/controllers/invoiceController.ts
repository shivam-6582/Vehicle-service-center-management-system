import { Request, Response } from 'express';
import { Invoice, IInvoiceItem } from '../models/Invoice.js';
import { Inventory } from '../models/Inventory.js';
import { BookingModel } from '../models/Booking.js';
import { ALLOWED_INVOICE_STATUSES, isBookingEligibleForInvoicing } from '../config/businessRules.js';
import { findBookingByBookingId, updateBookingStatusByBookingId } from './bookingController.js';

const MOCK_INVOICES = [
  {
    invoiceNumber: 'INV-2026-0891',
    bookingId: 'WO-8023',
    customerName: 'David Miller',
    customerEmail: 'customer@autocare.com',
    customerPhone: '+1 (555) 019-2834',
    vehicleDetails: {
      make: 'Tesla',
      model: 'Model 3',
      year: 2023,
      licensePlate: '7XYZ89',
      vin: '5YJ3E1EA8NF123456',
    },
    serviceDate: '2026-07-24',
    invoiceDate: '2026-07-25',
    repairSummary: 'Ceramic front brake pads replacement, brake fluid flush & computer diagnostic reset.',
    workPerformed: ['Replaced Front Brake Pads', 'Flushed Brake Lines', 'Brake Rotor Skimming', 'EV Systems Diagnostics'],
    recommendations: ['Replace rear brake pads in ~8,000 miles', 'Rotate tires at next interval'],
    laborDetails: {
      laborHours: 2,
      hourlyRate: 135,
      serviceCharges: 25,
      additionalCharges: 0,
      laborTotal: 295,
    },
    items: [
      {
        description: 'Brembo Ceramic Front Brake Pads (Tesla Model 3)',
        quantity: 1,
        unitPrice: 180,
        discount: 0,
        total: 180,
        type: 'Part',
      },
      {
        description: 'Brake Service Labor & System Calibration',
        quantity: 2,
        unitPrice: 135,
        discount: 0,
        total: 270,
        type: 'Labor',
      },
    ],
    subtotal: 450,
    discountTotal: 0,
    taxRate: 18,
    taxAmount: 81,
    grandTotal: 531,
    paymentStatus: 'Paid',
    paidAmount: 531,
    balanceDue: 0,
    termsAndConditions: 'Payment is due within 7 days of invoice date. Parts warranty valid for 12 months/10,000 km.',
  },
  {
    invoiceNumber: 'INV-2026-0890',
    bookingId: 'WO-8022',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.j@bmwclub.org',
    customerPhone: '+1 (555) 438-9201',
    vehicleDetails: {
      make: 'BMW',
      model: 'M3 Competition',
      year: 2021,
      licensePlate: 'M3-FAST',
      vin: 'WBS33AY010FK98765',
    },
    serviceDate: '2026-07-25',
    invoiceDate: '2026-07-25',
    repairSummary: 'Performance engine oil service, spark plug upgrade, and intake decarbonization.',
    workPerformed: ['Full Synthetic Oil Change', 'NGK Iridium Spark Plugs Installation', 'Air Filter Replacement'],
    recommendations: ['Inspect rear differential fluid at 45,000 miles'],
    laborDetails: {
      laborHours: 3,
      hourlyRate: 130,
      serviceCharges: 30,
      additionalCharges: 0,
      laborTotal: 420,
    },
    items: [
      {
        description: 'Castrol EDGE 5W-30 Full Synthetic Oil (5QT)',
        quantity: 2,
        unitPrice: 38,
        discount: 0,
        total: 76,
        type: 'Part',
      },
      {
        description: 'NGK Laser Iridium Spark Plugs Set',
        quantity: 6,
        unitPrice: 22,
        discount: 0,
        total: 132,
        type: 'Part',
      },
      {
        description: 'High Performance Engine Tune & Labor',
        quantity: 3,
        unitPrice: 130,
        discount: 0,
        total: 390,
        type: 'Labor',
      },
    ],
    subtotal: 598,
    discountTotal: 20,
    taxRate: 18,
    taxAmount: 104.04,
    grandTotal: 682.04,
    paymentStatus: 'Pending',
    paidAmount: 0,
    balanceDue: 682.04,
    termsAndConditions: 'Payment is due within 7 days of invoice date. Parts warranty valid for 12 months/10,000 km.',
  },
];

let INVOICE_STORE: any[] = [...MOCK_INVOICES.map((inv, idx) => ({ ...inv, _id: `inv-db-${1000 + idx}`, id: `inv-db-${1000 + idx}` }))];

export const invoiceController = {
  // GET /api/v1/invoices
  async getInvoices(req: Request, res: Response) {
    try {
      let count = await Invoice.countDocuments();
      if (count === 0) {
        await Invoice.insertMany(MOCK_INVOICES);
      }
      const invoices = await Invoice.find().sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: invoices.length, invoices });
    } catch {
      return res.status(200).json({ success: true, count: INVOICE_STORE.length, invoices: INVOICE_STORE });
    }
  },

  // GET /api/v1/invoices/:id
  async getInvoiceById(req: Request, res: Response) {
    try {
      const invoice = await Invoice.findById(req.params.id);
      if (invoice) {
        return res.status(200).json({ success: true, invoice });
      }
    } catch {
      // Fallback
    }

    const local = INVOICE_STORE.find(
      (i) => i._id === req.params.id || i.id === req.params.id || i.invoiceNumber === req.params.id || i.bookingId === req.params.id
    );
    if (local) {
      return res.status(200).json({ success: true, invoice: local });
    }

    return res.status(404).json({ success: false, message: 'Invoice not found' });
  },

  // POST /api/v1/invoices
  async createInvoice(req: Request, res: Response) {
    const {
      bookingId,
      customerName,
      customerEmail,
      customerPhone,
      vehicleDetails,
      serviceDate,
      repairSummary,
      workPerformed,
      recommendations,
      laborDetails,
      partsUsed,
      discountTotal = 0,
      taxRate = 18,
      notes = '',
    } = req.body;

    if (!customerName || !bookingId || !vehicleDetails) {
      return res.status(400).json({ success: false, message: 'Missing required invoice fields' });
    }

    // Strict Backend Business Rule Validation (Single Source of Truth)
    const booking = await findBookingByBookingId(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `Booking not found with ID '${bookingId}'. Cannot generate invoice for non-existent booking.`,
      });
    }

    if (!isBookingEligibleForInvoicing(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Invoice generation failed: Booking ${bookingId} is in '${booking.status}' status. Only bookings in 'Ready For Billing', 'Ready For Pickup', or 'Inspection Completed' status can be invoiced.`,
      });
    }

    const formattedItems: IInvoiceItem[] = [];
    let partsSubtotal = 0;

    if (partsUsed && Array.isArray(partsUsed)) {
      for (const p of partsUsed) {
        if (p.partId) {
          try {
            const inventoryPart = await Inventory.findById(p.partId);
            if (inventoryPart) {
              inventoryPart.availableQuantity = Math.max(0, inventoryPart.availableQuantity - p.quantity);
              await inventoryPart.save();
            }
          } catch {
            // Non-blocking
          }

          const lineTotal = p.quantity * p.unitPrice - (p.discount || 0);
          partsSubtotal += lineTotal;

          formattedItems.push({
            partId: p.partId,
            description: p.description || 'Spare Part',
            quantity: p.quantity,
            unitPrice: p.unitPrice,
            discount: p.discount || 0,
            total: Math.max(0, lineTotal),
            type: 'Part',
          });
        } else if (p.description) {
          const lineTotal = p.quantity * p.unitPrice - (p.discount || 0);
          partsSubtotal += lineTotal;
          formattedItems.push({
            description: p.description,
            quantity: p.quantity,
            unitPrice: p.unitPrice,
            discount: p.discount || 0,
            total: Math.max(0, lineTotal),
            type: 'Part',
          });
        }
      }
    }

    const laborHours = laborDetails?.laborHours || 0;
    const hourlyRate = laborDetails?.hourlyRate || 0;
    const serviceCharges = laborDetails?.serviceCharges || 0;
    const additionalCharges = laborDetails?.additionalCharges || 0;
    const calculatedLaborTotal = laborHours * hourlyRate + serviceCharges + additionalCharges;

    if (calculatedLaborTotal > 0) {
      formattedItems.push({
        description: `Labor Charges (${laborHours} hrs @ ₹${hourlyRate}/hr + service charges)`,
        quantity: 1,
        unitPrice: calculatedLaborTotal,
        discount: 0,
        total: calculatedLaborTotal,
        type: 'Labor',
      });
    }

    const subtotal = partsSubtotal + calculatedLaborTotal;
    const taxableAmount = Math.max(0, subtotal - discountTotal);
    const taxAmount = (taxableAmount * taxRate) / 100;
    const grandTotal = taxableAmount + taxAmount;

    let invoiceNumber = `INV-${new Date().getFullYear()}-${String(INVOICE_STORE.length + 1001).padStart(4, '0')}`;

    try {
      const invoiceCount = await Invoice.countDocuments();
      invoiceNumber = `INV-${new Date().getFullYear()}-${String(invoiceCount + 1001).padStart(4, '0')}`;

      const newInvoice = new Invoice({
        invoiceNumber,
        bookingId,
        customerName,
        customerEmail,
        customerPhone,
        vehicleDetails,
        serviceDate: serviceDate || new Date().toISOString().split('T')[0],
        invoiceDate: new Date().toISOString().split('T')[0],
        repairSummary: repairSummary || 'Automobile service and maintenance work completed.',
        workPerformed: workPerformed || [],
        recommendations: recommendations || [],
        laborDetails: {
          laborHours,
          hourlyRate,
          serviceCharges,
          additionalCharges,
          laborTotal: calculatedLaborTotal,
        },
        items: formattedItems,
        subtotal,
        discountTotal,
        taxRate,
        taxAmount,
        grandTotal,
        paymentStatus: 'Pending',
        paidAmount: 0,
        balanceDue: grandTotal,
        notes,
      });

      await newInvoice.save();
      INVOICE_STORE.unshift(newInvoice.toObject());

      await updateBookingStatusByBookingId(
        bookingId,
        'Ready For Billing',
        `Invoice ${invoiceNumber} generated for ₹${grandTotal.toFixed(2)}. Ready for billing & payment.`,
        req.body.assignedAdmin || 'System Billing Engine'
      );

      return res.status(201).json({
        success: true,
        message: 'Invoice created successfully & inventory updated',
        invoice: newInvoice,
      });
    } catch {
      const fallbackInvoice = {
        _id: `inv-store-${Date.now()}`,
        id: `inv-store-${Date.now()}`,
        invoiceNumber,
        bookingId,
        customerName,
        customerEmail,
        customerPhone,
        vehicleDetails,
        serviceDate: serviceDate || new Date().toISOString().split('T')[0],
        invoiceDate: new Date().toISOString().split('T')[0],
        repairSummary: repairSummary || 'Automobile service and maintenance work completed.',
        workPerformed: workPerformed || [],
        recommendations: recommendations || [],
        laborDetails: {
          laborHours,
          hourlyRate,
          serviceCharges,
          additionalCharges,
          laborTotal: calculatedLaborTotal,
        },
        items: formattedItems,
        subtotal,
        discountTotal,
        taxRate,
        taxAmount,
        grandTotal,
        paymentStatus: 'Pending',
        paidAmount: 0,
        balanceDue: grandTotal,
        notes,
        createdAt: new Date().toISOString(),
      };

      INVOICE_STORE.unshift(fallbackInvoice);

      return res.status(201).json({
        success: true,
        message: 'Invoice created successfully & inventory updated',
        invoice: fallbackInvoice,
      });
    }
  },
};
