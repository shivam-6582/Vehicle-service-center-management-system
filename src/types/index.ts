export type UserRole = 'Admin' | 'Customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  department?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface DashboardMetric {
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  iconName: string;
  description: string;
}

export interface WorkOrderSummary {
  id: string;
  orderNumber: string;
  customerName: string;
  vehicle: string;
  licensePlate: string;
  serviceType: string;
  status: 'Pending' | 'In Progress' | 'Inspection' | 'Completed' | 'Delivered';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  estimatedCost: number;
  finalCost?: number;
  createdAt: string;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  servicesCompleted: number;
}

export interface StatusDistribution {
  name: string;
  count: number;
  color: string;
}

export interface DashboardData {
  metrics: DashboardMetric[];
  recentOrders: WorkOrderSummary[];
  revenueTrends: RevenueDataPoint[];
  statusDistribution: StatusDistribution[];
}

export interface NavItem {
  title: string;
  path: string;
  icon: string;
  roles: UserRole[];
  badge?: string | number;
}

export interface SparePart {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  minThreshold: number;
  unitPrice: number;
  supplier: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: 'Labor' | 'Part';
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  vehicleInfo: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  dueDate: string;
  paidAt?: string;
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  dob?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  avatar?: string;
  status: 'Active VIP' | 'Regular Customer' | 'Pending' | 'Inactive';
  joinedDate: string;
  totalVehicles: number;
  totalSpent: number;
}

export interface VehicleRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  licensePlate: string;
  vehicleType: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Truck' | 'Convertible' | 'EV';
  make: string;
  model: string;
  variant?: string;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG';
  transmission: 'Automatic' | 'Manual' | 'Dual-Clutch';
  year: number;
  color?: string;
  engineNumber?: string;
  vin: string;
  insuranceProvider?: string;
  insuranceExpiry?: string;
  mileage: number;
  status: 'Active Fleet' | 'In Workshop' | 'Scheduled';
  vehicleImage?: string;
  lastServiceDate?: string;
  nextServiceDue?: string;
}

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

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Emergency';

export type ServiceCategory =
  | 'General Service'
  | 'Engine Repair'
  | 'Oil Change'
  | 'Wheel Alignment'
  | 'Brake Service'
  | 'Battery Replacement'
  | 'AC Service'
  | 'Tyre Replacement'
  | 'Dent & Paint'
  | 'Electrical Repair'
  | 'Insurance Claim'
  | 'Other';

export interface TimelineEvent {
  status: BookingStatus;
  description: string;
  updatedBy: string;
  timestamp: string;
}

export interface InternalNote {
  id?: string;
  note: string;
  author: string;
  timestamp: string;
}

export interface BookingRecord {
  id?: string;
  _id?: string;
  bookingId: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleId?: string;
  vehicleDetails: {
    licensePlate: string;
    make: string;
    model: string;
    variant?: string;
    fuelType?: string;
    ownerName?: string;
    year: number;
    vehicleType?: string;
  };
  serviceType: string;
  preferredDate: string;
  timeSlot: string;
  complaint: string;
  images?: string[];
  status: BookingStatus;
  priority: PriorityLevel;
  estimatedCost: number;
  finalCost?: number;
  estimatedCompletion?: string;
  assignedAdmin?: string;
  timeline: TimelineEvent[];
  internalNotes?: InternalNote[];
  customerNotes?: string;
  eligibleForInvoicing?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryItem {
  _id?: string;
  id?: string;
  partName: string;
  partNumber: string;
  category: string;
  brand: string;
  vendor: string;
  purchasePrice: number;
  sellingPrice: number;
  availableQuantity: number;
  minimumQuantity: number;
  location: string;
  warranty: string;
  description?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Net Banking' | 'Wallet';
export type PaymentStatus = 'Pending' | 'Paid' | 'Partial' | 'Refunded' | 'Cancelled';

export interface InvoiceLineItem {
  _id?: string;
  partId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  type: 'Labor' | 'Part' | 'ServiceCharge';
}

export interface InvoiceRecord {
  _id?: string;
  id?: string;
  invoiceNumber: string;
  bookingId: string;
  bookingRef?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleDetails: {
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vin?: string;
  };
  serviceDate: string;
  invoiceDate: string;
  repairSummary: string;
  workPerformed: string[];
  recommendations: string[];
  laborDetails: {
    laborHours: number;
    hourlyRate: number;
    serviceCharges: number;
    additionalCharges: number;
    laborTotal: number;
  };
  items: InvoiceLineItem[];
  subtotal: number;
  discountTotal: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  paidAmount: number;
  balanceDue: number;
  termsAndConditions: string;
  notes?: string;
  qrCodeUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  _id?: string;
  id?: string;
  transactionId: string;
  invoiceId: string;
  invoiceNumber: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  status: PaymentStatus;
  referenceNumber?: string;
  notes?: string;
  createdAt?: string;
}


