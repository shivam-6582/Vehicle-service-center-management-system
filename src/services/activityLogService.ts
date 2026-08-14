import { ApiClient } from './api';

export interface ActivityLog {
  _id: string;
  user: string;
  userRole?: string;
  action: string;
  module: string;
  details?: string;
  ipAddress?: string;
  browser?: string;
  date: string;
  time: string;
}

export class ActivityLogService {
  static async getActivityLogs(filters?: { module?: string; user?: string; date?: string }): Promise<{ success: boolean; logs: ActivityLog[] }> {
    const query = new URLSearchParams();
    if (filters?.module) query.append('module', filters.module);
    if (filters?.user) query.append('user', filters.user);
    if (filters?.date) query.append('date', filters.date);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return ApiClient.get(`/activity-logs${queryString}`);
  }

  static async logAction(action: string, module: string, details?: string): Promise<{ success: boolean }> {
    return ApiClient.post('/activity-logs', { action, module, details });
  }
}
