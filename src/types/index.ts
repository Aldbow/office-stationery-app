// User Types
export type UserRole = 'admin' | 'manager' | 'employee' | 'procurement' | 'auditor';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  departmentId?: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

// Category Types
export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  createdAt: Date;
}

// Supplier Types
export interface Supplier {
  id: string;
  companyName: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId?: string;
  description?: string;
  unitPrice?: number;
  supplierId?: string;
  minStockLevel: number;
  reorderPoint: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Location Types
export interface Location {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
}

// Inventory Types
export interface Inventory {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  reservedQuantity: number;
  lastUpdated: Date;
}

// Department Types
export interface Department {
  id: string;
  name: string;
  managerId?: string;
  budgetLimit?: number;
  monthlyBudget?: number;
  createdAt: Date;
}

// Request Types
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface RequestItem {
  id: string;
  requestId: string;
  productId: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface Request {
  id: string;
  requesterId: string;
  departmentId: string;
  status: RequestStatus;
  priority: Priority;
  requestedDate: Date;
  requiredDate?: Date;
  approvedBy?: string;
  approvedDate?: Date;
  totalCost?: number;
  notes?: string;
  items: RequestItem[];
}

// Analytics Types
export interface InventoryAnalytics {
  lowStockItems: Product[];
  outOfStockItems: Product[];
  totalValue: number;
  reorderRequired: Product[];
}

export interface RequestAnalytics {
  pendingRequests: number;
  approvalRate: number;
  avgProcessingTime: number;
  departmentStats: Record<string, any>;
}

export interface UsageTrend {
  productId: string;
  productName: string;
  usageData: { date: Date; quantity: number }[];
}

// Component Types
export interface DataTableColumn {
  id: string;
  label: string;
  render?: (value: any) => React.ReactNode;
  sortable?: boolean;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
}