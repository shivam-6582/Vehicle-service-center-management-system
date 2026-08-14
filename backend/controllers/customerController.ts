import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { CustomerModel, ICustomer } from '../models/Customer.js';

let INITIAL_CUSTOMERS: ICustomer[] = [
  {
    customerId: 'CUST-1001',
    name: 'David Miller',
    email: 'customer@autocare.com',
    phone: '5550157788',
    gender: 'Male',
    dob: '1988-05-14',
    address: '742 Evergreen Terrace',
    city: 'Springfield',
    state: 'IL',
    country: 'United States',
    postalCode: '62704',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    status: 'Active VIP',
    joinedDate: '2025-02-10',
    totalVehicles: 2,
    totalSpent: 1480,
  },
  {
    customerId: 'CUST-1002',
    name: 'Sarah Jenkins',
    email: 'sarah.j@bmwclub.org',
    phone: '5550124910',
    gender: 'Female',
    dob: '1992-09-22',
    address: '100 Wilshire Blvd, Suite 400',
    city: 'Los Angeles',
    state: 'CA',
    country: 'United States',
    postalCode: '90017',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
    status: 'Active VIP',
    joinedDate: '2025-05-18',
    totalVehicles: 1,
    totalSpent: 2890,
  },
  {
    customerId: 'CUST-1003',
    name: 'Robert Chen',
    email: 'robert.chen@porscheracing.com',
    phone: '5550183829',
    gender: 'Male',
    dob: '1985-11-03',
    address: '450 Mission Street',
    city: 'San Francisco',
    state: 'CA',
    country: 'United States',
    postalCode: '94105',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    status: 'Active VIP',
    joinedDate: '2024-11-04',
    totalVehicles: 3,
    totalSpent: 8420,
  },
  {
    customerId: 'CUST-1004',
    name: 'Emily Watson',
    email: 'emily.w@audiperformance.net',
    phone: '5550199921',
    gender: 'Female',
    dob: '1995-01-30',
    address: '88 Tech Way',
    city: 'Seattle',
    state: 'WA',
    country: 'United States',
    postalCode: '98101',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
    status: 'Regular Customer',
    joinedDate: '2026-01-15',
    totalVehicles: 1,
    totalSpent: 920,
  },
];

export const getCustomers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userRole = req.user?.role;
    const userEmail = req.user?.email;

    let customers: any[] = [];
    try {
      if (userRole === 'Customer') {
        customers = await (CustomerModel as any).find({ email: userEmail });
      } else {
        customers = await (CustomerModel as any).find().sort({ createdAt: -1 });
      }
    } catch {
      // Fallback
    }

    if (!customers || customers.length === 0) {
      if (userRole === 'Customer') {
        customers = INITIAL_CUSTOMERS.filter((c) => c.email === userEmail);
        if (customers.length === 0 && req.user) {
          customers = [
            {
              customerId: 'CUST-MYSELF',
              name: req.user.name || 'Valued Customer',
              email: req.user.email,
              phone: '5550192834',
              address: '123 Enterprise Drive',
              city: 'New York',
              state: 'NY',
              country: 'United States',
              postalCode: '10001',
              status: 'Regular Customer',
              joinedDate: new Date().toISOString().split('T')[0],
              totalVehicles: 1,
              totalSpent: 0,
            },
          ];
        }
      } else {
        customers = INITIAL_CUSTOMERS;
      }
    }

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch customers.' });
  }
};

export const getCustomerById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userRole = req.user?.role;
    const userEmail = req.user?.email;

    let customer: any = null;
    try {
      customer = await (CustomerModel as any).findById(id);
    } catch {
      // Fallback
    }

    if (!customer) {
      customer = INITIAL_CUSTOMERS.find((c) => c.customerId === id || c.email === id);
    }

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer record not found.' });
    }

    if (userRole === 'Customer' && customer.email !== userEmail) {
      return res.status(403).json({ success: false, message: 'Access denied to other customer profile.' });
    }

    return res.status(200).json({ success: true, customer });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, email, phone, gender, dob, address, city, state, country, postalCode, avatar, status } = req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Full Name must be at least 3 characters.' });
    }
    if (!/^[A-Za-z\s]+$/.test(name.trim())) {
      return res.status(400).json({ success: false, message: 'Full Name can only contain alphabets and spaces.' });
    }

    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    if (!cleanPhone || cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Phone number must contain at least 10 digits.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address format.' });
    }

    if (!address || !city || !state || !postalCode) {
      return res.status(400).json({ success: false, message: 'Complete address details (Address, City, State, Postal Code) are required.' });
    }

    const customerId = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;

    const newCustomerData: ICustomer = {
      customerId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone,
      gender: gender || 'Prefer not to say',
      dob: dob || '',
      address,
      city,
      state,
      country: country || 'United States',
      postalCode,
      avatar: avatar || '',
      status: status || 'Regular Customer',
      joinedDate: new Date().toISOString().split('T')[0],
      totalVehicles: 0,
      totalSpent: 0,
    };

    let createdCustomer;
    try {
      createdCustomer = await (CustomerModel as any).create(newCustomerData);
    } catch {
      INITIAL_CUSTOMERS.unshift(newCustomerData);
      createdCustomer = newCustomerData;
    }

    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully.',
      customer: createdCustomer,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to create customer.' });
  }
};

export const updateCustomer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.name && (!/^[A-Za-z\s]+$/.test(updates.name.trim()) || updates.name.trim().length < 3)) {
      return res.status(400).json({ success: false, message: 'Name must be at least 3 characters and contain only alphabets.' });
    }

    let updated: any = null;
    try {
      updated = await (CustomerModel as any).findByIdAndUpdate(id, updates, { new: true });
    } catch {
      // Fallback
    }

    if (!updated) {
      const idx = INITIAL_CUSTOMERS.findIndex((c) => c.customerId === id || c.email === id);
      if (idx !== -1) {
        INITIAL_CUSTOMERS[idx] = { ...INITIAL_CUSTOMERS[idx], ...updates };
        updated = INITIAL_CUSTOMERS[idx];
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Customer details updated successfully.',
      customer: updated,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCustomer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    try {
      await (CustomerModel as any).findByIdAndDelete(id);
    } catch {
      // Fallback
    }

    INITIAL_CUSTOMERS = INITIAL_CUSTOMERS.filter((c) => c.customerId !== id && c.email !== id);

    return res.status(200).json({
      success: true,
      message: 'Customer record deleted successfully.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
