import { VehicleRecord } from '../types';

const API_URL = '/api/v1/vehicles';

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

export const vehicleService = {
  async getAll(): Promise<{ success: boolean; count: number; vehicles: VehicleRecord[] }> {
    try {
      const res = await fetch(API_URL, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
      return { success: false, count: 0, vehicles: [] };
    } catch {
      return { success: false, count: 0, vehicles: [] };
    }
  },

  async getById(id: string): Promise<{ success: boolean; vehicle: VehicleRecord }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return await res.json();
  },

  async create(data: Partial<VehicleRecord>): Promise<{ success: boolean; vehicle: VehicleRecord; message: string }> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },
};
