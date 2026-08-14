import { Request, Response } from 'express';
import { NotificationModel } from '../models/Notification.js';
import { isMongoConnected } from '../config/db.js';

let memoryNotifications = [
  {
    _id: 'notif-1',
    title: 'New Service Booking Reserved',
    message: 'Tesla Model S scheduled for 10:00 AM full brake service drop-off.',
    type: 'New Booking',
    isRead: false,
    link: '/appointments',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    _id: 'notif-2',
    title: 'Vehicle Service Completed',
    message: 'Service Order #WO-8023 completed and quality inspected by shop foreman.',
    type: 'Vehicle Ready',
    isRead: false,
    link: '/work-orders',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    _id: 'notif-3',
    title: 'Tax Invoice Generated',
    message: 'Invoice #INV-2024-089 generated for $340.00. Ready for customer review.',
    type: 'Invoice Generated',
    isRead: false,
    link: '/billing',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    _id: 'notif-4',
    title: 'Low Inventory Alert',
    message: 'Synthetic Motor Oil 5W-30 (SKU: OIL-SYN-5W30) reached low threshold (8 units left).',
    type: 'Low Stock',
    isRead: true,
    link: '/inventory',
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
  {
    _id: 'notif-5',
    title: 'Payment Received',
    message: 'Payment of $245.00 recorded for Invoice #INV-2024-082 via Credit Card.',
    type: 'Payment Received',
    isRead: true,
    link: '/billing',
    createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
  },
];

export const getNotifications = async (req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      const notifications = await NotificationModel.find().sort({ createdAt: -1 });
      const unreadCount = await NotificationModel.countDocuments({ isRead: false });
      return res.json({ success: true, notifications, unreadCount });
    }

    const unreadCount = memoryNotifications.filter((n) => !n.isRead).length;
    return res.json({ success: true, notifications: memoryNotifications, unreadCount });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (isMongoConnected) {
      await (NotificationModel as any).findByIdAndUpdate(id, { isRead: true });
    } else {
      const index = memoryNotifications.findIndex((n) => n._id === id);
      if (index !== -1) memoryNotifications[index].isRead = true;
    }
    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      await (NotificationModel as any).updateMany({ isRead: false }, { isRead: true });
    } else {
      memoryNotifications.forEach((n) => (n.isRead = true));
    }
    return res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteNotification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (isMongoConnected) {
      await (NotificationModel as any).findByIdAndDelete(id);
    } else {
      memoryNotifications = memoryNotifications.filter((n) => n._id !== id);
    }
    return res.json({ success: true, message: 'Notification deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const clearAllNotifications = async (req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      await (NotificationModel as any).deleteMany({});
    } else {
      memoryNotifications = [];
    }
    return res.json({ success: true, message: 'All notifications cleared' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createNotificationHelper = async (notif: {
  title: string;
  message: string;
  type: 'New Booking' | 'Booking Cancelled' | 'Vehicle Ready' | 'Invoice Generated' | 'Payment Received' | 'Low Stock' | 'Service Completed' | 'System';
  link?: string;
}) => {
  const newNotif = {
    _id: `notif-${Date.now()}`,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    isRead: false,
    link: notif.link || '',
    createdAt: new Date().toISOString(),
  };

  memoryNotifications.unshift(newNotif);

  if (isMongoConnected) {
    try {
      await NotificationModel.create(newNotif);
    } catch (e) {
      console.error('[Notification Error]', e);
    }
  }
};
