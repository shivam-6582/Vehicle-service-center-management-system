import { ApiClient } from './api';

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'New Booking' | 'Booking Cancelled' | 'Vehicle Ready' | 'Invoice Generated' | 'Payment Received' | 'Low Stock' | 'Service Completed' | 'System';
  isRead: boolean;
  link?: string;
  createdAt?: string;
}

export class NotificationService {
  static async getNotifications(): Promise<{ success: boolean; notifications: NotificationItem[]; unreadCount: number }> {
    return ApiClient.get('/notifications');
  }

  static async markAsRead(id: string): Promise<{ success: boolean }> {
    return ApiClient.put(`/notifications/${id}/read`, {});
  }

  static async markAllAsRead(): Promise<{ success: boolean }> {
    return ApiClient.put('/notifications/read-all', {});
  }

  static async deleteNotification(id: string): Promise<{ success: boolean }> {
    return ApiClient.delete(`/notifications/${id}`);
  }

  static async clearAll(): Promise<{ success: boolean }> {
    return ApiClient.delete('/notifications');
  }
}
