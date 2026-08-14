import { ApiClient } from './api';

export class BackupService {
  static async exportFullDatabase(): Promise<any> {
    return ApiClient.get('/backup/export-json');
  }

  static async restoreDatabase(backupPayload: any): Promise<{ success: boolean; message: string }> {
    return ApiClient.post('/backup/restore', { backupPayload });
  }

  static async exportModuleData(moduleName: string): Promise<{ success: boolean; module: string; count: number; data: any[] }> {
    return ApiClient.get(`/backup/export-module/${moduleName}`);
  }
}
