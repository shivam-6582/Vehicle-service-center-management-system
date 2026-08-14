import { InvoiceRecord } from '../types';

const API_URL = '/api/v1/invoices';

const getAuthHeaders = () => {
  const token =
    localStorage.getItem('autocare_access_token') ||
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('autocare_access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const invoiceService = {
  async getAll(): Promise<{ success: boolean; count: number; invoices: InvoiceRecord[] }> {
    try {
      const res = await fetch(API_URL, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
      return { success: false, count: 0, invoices: [] };
    } catch {
      return { success: false, count: 0, invoices: [] };
    }
  },

  async getById(id: string): Promise<{ success: boolean; invoice: InvoiceRecord }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return await res.json();
  },

  async create(data: any): Promise<{ success: boolean; invoice?: InvoiceRecord; message?: string }> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },
};
