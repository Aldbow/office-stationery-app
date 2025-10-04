import { z } from 'zod';

// Product Schemas
export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  categoryId: z.string().optional(),
  description: z.string().optional(),
  unitPrice: z.string().optional(),
  supplierId: z.string().optional(),
  minStockLevel: z.number().int().min(0).optional(),
  reorderPoint: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.string().uuid(),
});

// Category Schemas
export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  parentId: z.string().optional(),
});

export const updateCategorySchema = createCategorySchema.extend({
  id: z.string().uuid(),
});

// Supplier Schemas
export const createSupplierSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  contactName: z.string().optional(),
  email: z.string().email('Invalid email').optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateSupplierSchema = createSupplierSchema.extend({
  id: z.string().uuid(),
});

// Department Schemas
export const createDepartmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  managerId: z.string().optional(),
  budgetLimit: z.string().optional(),
  monthlyBudget: z.string().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.extend({
  id: z.string().uuid(),
});

// Request Schemas
export const createRequestSchema = z.object({
  departmentId: z.string().uuid(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  requiredDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
      unitPrice: z.string().optional(),
    })
  ),
});

export const updateRequestSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['pending', 'approved', 'rejected', 'fulfilled']),
  approvedBy: z.string().uuid().optional(),
  approvedDate: z.string().optional(),
});

// User Schemas
export const createUserSchema = z.object({
  email: z.string().email('Invalid email'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  departmentId: z.string().optional(),
  role: z.enum(['admin', 'manager', 'employee', 'procurement', 'auditor']),
});

export const updateUserSchema = createUserSchema.extend({
  id: z.string().uuid(),
});

// Inventory Schemas
export const inventoryAdjustmentSchema = z.object({
  productId: z.string().uuid(),
  locationId: z.string().uuid(),
  quantity: z.number().int(),
  reason: z.string().min(1, 'Reason is required'),
});

// Location Schemas
export const createLocationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});