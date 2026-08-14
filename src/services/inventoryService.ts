import { InventoryItem } from '../types';

const API_URL = '/api/v1/inventory';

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

export const inventoryService = {
  async getAll(): Promise<{ success: boolean; count: number; items: InventoryItem[] }> {
    try {
      const res = await fetch(API_URL, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
      return { success: false, count: 0, items: [] };
    } catch {
      return { success: false, count: 0, items: [] };
    }
  },

  async getById(id: string): Promise<{ success: boolean; item: InventoryItem }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return await res.json();
  },

  async create(data: Partial<InventoryItem>): Promise<{ success: boolean; item?: InventoryItem; message?: string }> {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  async update(id: string, data: Partial<InventoryItem>): Promise<{ success: boolean; item?: InventoryItem; message?: string }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  },

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return await res.json();
  },
};
