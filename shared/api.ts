/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

// Database Types
export type ID = string;
export type Unit = "pcs" | "kg" | "ltr" | "box" | "g" | "ml" | "m" | "cm";

export interface User {
  _id: ID;
  username: string;
  email: string;
  role: 'admin' | 'manager' | 'cashier';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: ID;
  name: string;
  parentId?: ID | null;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  _id: ID;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  paymentTerms?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: ID;
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId?: ID | null;
  supplierId?: ID | null;
  unit: Unit;
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStock?: number;
  maxStock?: number;
  reorderLevel?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseItem {
  productId: ID;
  qty: number;
  cost: number;
  batch?: string;
  expiry?: string;
  total: number;
}

export interface Purchase {
  _id: ID;
  purchaseNumber: string;
  date: string;
  supplierId?: ID | null;
  items: PurchaseItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  createdBy: ID;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  productId: ID;
  qty: number;
  price: number;
  discount?: number;
  total: number;
}

export interface Sale {
  _id: ID;
  saleNumber: string;
  date: string;
  items: SaleItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  customer?: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod: 'cash' | 'card' | 'upi' | 'credit';
  status: 'completed' | 'refunded' | 'cancelled';
  notes?: string;
  createdBy: ID;
  createdAt: string;
  updatedAt: string;
}

export interface StockAdjustment {
  _id: ID;
  date: string;
  productId: ID;
  qtyChange: number;
  reason: string;
  reference?: string;
  notes?: string;
  createdBy: ID;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  _id: ID;
  currency: string;
  defaultTaxRate: number;
  companyName: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  lowStockThreshold: number;
  autoGenerateBarcode: boolean;
  barcodePrefix: string;
  invoicePrefix: string;
  purchasePrefix: string;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardStats {
  totalStockValue: number;
  lowStockCount: number;
  todaysSales: number;
  profitToday: number;
  salesTrend: Array<{
    _id: string;
    totalSales: number;
  }>;
  lowStockProducts: Product[];
}

export interface RecentActivity {
  type: 'sale' | 'purchase' | 'adjustment';
  id: string;
  date: string;
  description: string;
  user: User;
  details: string;
}