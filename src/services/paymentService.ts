import { PaymentRecord } from '../types';

const API_URL = '/api/v1/payments';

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

export const paymentService = {
  async getAll(): Promise<{ success: boolean; count: number; payments: PaymentRecord[] }> {
    try {
      const res = await fetch(API_URL, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
      return { success: false, count: 0, payments: [] };
    } catch {
      return { success: false, count: 0, payments: [] };
    }
  },

  async create(data: {
    invoiceId?: string;
    invoiceNumber?: string;
    amount: number;
    paymentMethod: string;
    referenceNumber?: string;
    notes?: string;
  }): Promise<{
    success: boolean;
    payment?: PaymentRecord;
    invoiceStatus?: string;
    balanceRemaining?: number;
    message?: string;
  }> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  async updateStatus(id: string, status: string): Promise<{ success: boolean; payment?: PaymentRecord; message?: string }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return await res.json();
  },
};
