import { BookingRecord, BookingStatus, PriorityLevel } from '../types';

const API_URL = '/api/v1/bookings';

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

export const bookingService = {
  async getAll(): Promise<{ success: boolean; count: number; bookings: BookingRecord[] }> {
    const res = await fetch(API_URL, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch bookings from server');
    }
    return data;
  },

  async getById(id: string): Promise<{ success: boolean; booking: BookingRecord }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch booking details');
    return data;
  },

  async create(bookingData: Partial<BookingRecord>): Promise<{ success: boolean; message: string; booking: BookingRecord }> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookingData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create booking');
    return data;
  },

  async updateStatus(payload: {
    bookingId: string;
    status: BookingStatus;
    note?: string;
    assignedAdmin?: string;
    estimatedCost?: number;
    estimatedCompletion?: string;
  }): Promise<{ success: boolean; message: string; booking: BookingRecord }> {
    const res = await fetch(`${API_URL}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update status');
    return data;
  },

  async reschedule(payload: {
    bookingId: string;
    preferredDate: string;
    timeSlot: string;
    reason?: string;
  }): Promise<{ success: boolean; message: string; booking: BookingRecord }> {
    const res = await fetch(`${API_URL}/reschedule`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to reschedule appointment');
    return data;
  },

  async cancel(payload: {
    bookingId: string;
    reason?: string;
  }): Promise<{ success: boolean; message: string; booking: BookingRecord }> {
    const res = await fetch(`${API_URL}/cancel`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to cancel booking');
    return data;
  },

  async addInternalNote(bookingId: string, note: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_URL}/${bookingId}/notes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ note }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to add internal note');
    return data;
  },

  async update(id: string, updates: Partial<BookingRecord>): Promise<{ success: boolean; message: string; booking: BookingRecord }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update booking');
    return data;
  },

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete booking');
    return data;
  },
};
