import { createContext, useContext, useEffect, useState } from "react";
import { 
  Product, 
  Category, 
  Supplier, 
  Purchase, 
  Sale, 
  StockAdjustment, 
  Settings,
  DashboardStats,
  RecentActivity,
  User,
  ApiResponse,
  PaginatedResponse
} from "@shared/api";

// API Base URL
const API_BASE = '/api';

// API Helper Functions
const apiCall = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
};

// Products API
export const productsApi = {
  getAll: (params?: { search?: string; category?: string; supplier?: string; lowStock?: boolean; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.category) searchParams.append('category', params.category);
    if (params?.supplier) searchParams.append('supplier', params.supplier);
    if (params?.lowStock) searchParams.append('lowStock', 'true');
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<Product>>(`/products?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<Product>(`/products/${id}`),
  create: (product: Partial<Product>) => apiCall<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  }),
  update: (id: string, product: Partial<Product>) => apiCall<Product>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/products/${id}`, {
    method: 'DELETE',
  }),
  adjustStock: (id: string, qtyChange: number, reason: string) => apiCall<Product>(`/products/${id}/adjust-stock`, {
    method: 'POST',
    body: JSON.stringify({ qtyChange, reason }),
  }),
};

// Categories API
export const categoriesApi = {
  getAll: () => apiCall<Category[]>('/categories'),
  getTree: () => apiCall<Category[]>('/categories/tree'),
  getById: (id: string) => apiCall<Category>(`/categories/${id}`),
  create: (category: Partial<Category>) => apiCall<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  }),
  update: (id: string, category: Partial<Category>) => apiCall<Category>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(category),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/categories/${id}`, {
    method: 'DELETE',
  }),
};

// Suppliers API
export const suppliersApi = {
  getAll: (params?: { search?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<Supplier>>(`/suppliers?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<Supplier>(`/suppliers/${id}`),
  create: (supplier: Partial<Supplier>) => apiCall<Supplier>('/suppliers', {
    method: 'POST',
    body: JSON.stringify(supplier),
  }),
  update: (id: string, supplier: Partial<Supplier>) => apiCall<Supplier>(`/suppliers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(supplier),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/suppliers/${id}`, {
    method: 'DELETE',
  }),
};

// Purchases API
export const purchasesApi = {
  getAll: (params?: { startDate?: string; endDate?: string; supplier?: string; status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.supplier) searchParams.append('supplier', params.supplier);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<Purchase>>(`/purchases?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<Purchase>(`/purchases/${id}`),
  create: (purchase: Partial<Purchase>) => apiCall<Purchase>('/purchases', {
    method: 'POST',
    body: JSON.stringify(purchase),
  }),
  update: (id: string, purchase: Partial<Purchase>) => apiCall<Purchase>(`/purchases/${id}`, {
    method: 'PUT',
    body: JSON.stringify(purchase),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/purchases/${id}`, {
    method: 'DELETE',
  }),
};

// Sales API
export const salesApi = {
  getAll: (params?: { startDate?: string; endDate?: string; customer?: string; status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.customer) searchParams.append('customer', params.customer);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<Sale>>(`/sales?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<Sale>(`/sales/${id}`),
  create: (sale: Partial<Sale>) => apiCall<Sale>('/sales', {
    method: 'POST',
    body: JSON.stringify(sale),
  }),
  update: (id: string, sale: Partial<Sale>) => apiCall<Sale>(`/sales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(sale),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/sales/${id}`, {
    method: 'DELETE',
  }),
};

// Stock Adjustments API
export const stockAdjustmentsApi = {
  getAll: (params?: { startDate?: string; endDate?: string; productId?: string; reason?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.productId) searchParams.append('productId', params.productId);
    if (params?.reason) searchParams.append('reason', params.reason);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<StockAdjustment>>(`/stock-adjustments?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<StockAdjustment>(`/stock-adjustments/${id}`),
  create: (adjustment: Partial<StockAdjustment>) => apiCall<StockAdjustment>('/stock-adjustments', {
    method: 'POST',
    body: JSON.stringify(adjustment),
  }),
  update: (id: string, adjustment: Partial<StockAdjustment>) => apiCall<StockAdjustment>(`/stock-adjustments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(adjustment),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/stock-adjustments/${id}`, {
    method: 'DELETE',
  }),
};

// Settings API
export const settingsApi = {
  get: () => apiCall<Settings>('/settings'),
  update: (settings: Partial<Settings>) => apiCall<Settings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  }),
};

// Dashboard API
export const dashboardApi = {
  getStats: () => apiCall<DashboardStats>('/dashboard/stats'),
  getRecentActivity: (limit?: number) => apiCall<RecentActivity[]>(`/dashboard/recent-activity?limit=${limit || 20}`),
};

// Users API
export const usersApi = {
  getAll: (params?: { search?: string; role?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.role) searchParams.append('role', params.role);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    return apiCall<PaginatedResponse<User>>(`/users?${searchParams.toString()}`);
  },
  getById: (id: string) => apiCall<User>(`/users/${id}`),
  create: (user: Partial<User & { password: string }>) => apiCall<User>('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  }),
  update: (id: string, user: Partial<User & { password?: string }>) => apiCall<User>(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(user),
  }),
  delete: (id: string) => apiCall<{ message: string }>(`/users/${id}`, {
    method: 'DELETE',
  }),
  login: (username: string, password: string) => apiCall<{ user: User; message: string }>('/users/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
};

// Seed API
export const seedApi = {
  seed: () => apiCall<{ message: string; data: any }>('/seed', {
    method: 'POST',
  }),
  clear: () => apiCall<{ message: string }>('/seed', {
    method: 'DELETE',
  }),
};

// API Context
interface ApiContextType {
  productsApi: typeof productsApi;
  categoriesApi: typeof categoriesApi;
  suppliersApi: typeof suppliersApi;
  purchasesApi: typeof purchasesApi;
  salesApi: typeof salesApi;
  stockAdjustmentsApi: typeof stockAdjustmentsApi;
  settingsApi: typeof settingsApi;
  dashboardApi: typeof dashboardApi;
  usersApi: typeof usersApi;
  seedApi: typeof seedApi;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const value: ApiContextType = {
    productsApi,
    categoriesApi,
    suppliersApi,
    purchasesApi,
    salesApi,
    stockAdjustmentsApi,
    settingsApi,
    dashboardApi,
    usersApi,
    seedApi,
  };

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within ApiProvider');
  }
  return context;
}
