import { Request, Response } from 'express';
import { ActivityLogModel } from '../models/ActivityLog.js';
import { isMongoConnected } from '../config/db.js';

let memoryLogs = [
  {
    _id: 'log-1',
    user: 'Admin User',
    userRole: 'Admin',
    action: 'Login',
    module: 'Authentication',
    details: 'Successful administrator sign-in via credentials',
    ipAddress: '192.168.1.102',
    browser: 'Chrome 124.0 / macOS',
    date: new Date().toISOString().split('T')[0],
    time: '08:30 AM',
  },
  {
    _id: 'log-2',
    user: 'Admin User',
    userRole: 'Admin',
    action: 'Booking Created',
    module: 'Appointments',
    details: 'Created service appointment BK-8092 for Customer Alex Mercer',
    ipAddress: '192.168.1.102',
    browser: 'Chrome 124.0 / macOS',
    date: new Date().toISOString().split('T')[0],
    time: '09:15 AM',
  },
  {
    _id: 'log-3',
    user: 'Technician Bay 1',
    userRole: 'Admin',
    action: 'Booking Updated',
    module: 'Work Orders',
    details: 'Status changed from Scheduled to In Service for BK-8092',
    ipAddress: '10.0.0.15',
    browser: 'Safari 17.2 / iPadOS',
    date: new Date().toISOString().split('T')[0],
    time: '10:00 AM',
  },
  {
    _id: 'log-4',
    user: 'Admin User',
    userRole: 'Admin',
    action: 'Invoice Generated',
    module: 'Billing',
    details: 'Generated tax invoice INV-2024-882 for ₹340.00',
    ipAddress: '192.168.1.102',
    browser: 'Chrome 124.0 / macOS',
    date: new Date().toISOString().split('T')[0],
    time: '11:20 AM',
  },
  {
    _id: 'log-5',
    user: 'Alex Mercer',
    userRole: 'Customer',
    action: 'Payment Recorded',
    module: 'Payments',
    details: 'Processed online credit card payment of ₹340.00 for INV-2024-882',
    ipAddress: '72.229.28.14',
    browser: 'Mobile Safari / iOS',
    date: new Date().toISOString().split('T')[0],
    time: '11:45 AM',
  },
  {
    _id: 'log-6',
    user: 'Admin User',
    userRole: 'Admin',
    action: 'Inventory Updated',
    module: 'Inventory',
    details: 'Deducted 1x Ceramic Brake Pad Set (SKU: BP-CER-001)',
    ipAddress: '192.168.1.102',
    browser: 'Chrome 124.0 / macOS',
    date: new Date().toISOString().split('T')[0],
    time: '12:05 PM',
  },
];

export const logActivity = async (data: {
  user: string;
  userRole?: string;
  action: string;
  module: string;
  details?: string;
  ipAddress?: string;
  browser?: string;
}) => {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const entry = {
    _id: `log-${Date.now()}`,
    user: data.user,
    userRole: data.userRole || 'Admin',
    action: data.action,
    module: data.module,
    details: data.details || '',
    ipAddress: data.ipAddress || '127.0.0.1',
    browser: data.browser || 'Chrome / WebApp',
    date,
    time,
  };

  memoryLogs.unshift(entry);

  if (isMongoConnected) {
    try {
      await ActivityLogModel.create(entry);
    } catch (e) {
      console.error('[ActivityLog Error]', e);
    }
  }
};

export const getActivityLogs = async (req: Request, res: Response) => {
  try {
    const { module: moduleFilter, user: userFilter, date: dateFilter } = req.query;

    if (isMongoConnected) {
      let query: any = {};
      if (moduleFilter) query.module = moduleFilter;
      if (userFilter) query.user = new RegExp(String(userFilter), 'i');
      if (dateFilter) query.date = dateFilter;

      const logs = await ActivityLogModel.find(query).sort({ createdAt: -1 }).limit(100);
      return res.json({ success: true, logs });
    }

    let filtered = [...memoryLogs];
    if (moduleFilter) {
      filtered = filtered.filter((l) => l.module === moduleFilter);
    }
    if (userFilter) {
      filtered = filtered.filter((l) => l.user.toLowerCase().includes(String(userFilter).toLowerCase()));
    }
    if (dateFilter) {
      filtered = filtered.filter((l) => l.date === dateFilter);
    }

    return res.json({ success: true, logs: filtered });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createActivityLogEndpoint = async (req: Request, res: Response) => {
  try {
    const { action, module, details } = req.body;
    const user = (req as any).user?.name || 'System User';
    const userRole = (req as any).user?.role || 'Admin';
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    const browser = req.headers['user-agent'] || 'Chrome / macOS';

    await logActivity({
      user,
      userRole,
      action,
      module,
      details,
      ipAddress: String(ipAddress),
      browser,
    });

    return res.json({ success: true, message: 'Activity logged successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
