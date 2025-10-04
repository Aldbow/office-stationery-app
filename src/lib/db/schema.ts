import { pgTable, pgEnum, uuid, varchar, text, integer, decimal, boolean, timestamp, date, foreignKey, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const requestStatusEnum = pgEnum('request_status', ['pending', 'approved', 'rejected', 'fulfilled']);
export const priorityEnum = pgEnum('priority', ['low', 'medium', 'high', 'urgent']);
export const userRoleEnum = pgEnum('user_role', ['admin', 'manager', 'employee', 'procurement', 'auditor']);

// Tables
export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  description: text('description'),
  parentId: uuid('parent_id'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    parentIdx: foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: 'categories_parent_id_fkey'
    }),
    nameIdx: uniqueIndex('categories_name_idx').on(table.name),
  };
});

export const suppliers = pgTable('suppliers', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyName: varchar('company_name', { length: 255 }).notNull(),
  contactName: varchar('contact_name', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  address: text('address'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  sku: varchar('sku', { length: 100 }).notNull().unique(),
  categoryId: uuid('category_id'),
  description: text('description'),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  supplierId: uuid('supplier_id'),
  minStockLevel: integer('min_stock_level').default(0),
  reorderPoint: integer('reorder_point').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => {
  return {
    skuIdx: uniqueIndex('products_sku_idx').on(table.sku),
  };
});

export const locations = pgTable('locations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').notNull(),
  locationId: uuid('location_id').notNull(),
  quantity: integer('quantity').notNull().default(0),
  reservedQuantity: integer('reserved_quantity').default(0),
  lastUpdated: timestamp('last_updated').defaultNow(),
}, (table) => {
  return {
    productIdIdx: uniqueIndex('inventory_product_id_idx').on(table.productId, table.locationId),
    fkProductId: foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: 'inventory_product_id_fkey'
    }),
    fkLocationId: foreignKey({
      columns: [table.locationId],
      foreignColumns: [locations.id],
      name: 'inventory_location_id_fkey'
    }),
  };
});

export const departments = pgTable('departments', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  managerId: uuid('manager_id'),
  budgetLimit: decimal('budget_limit', { precision: 12, scale: 2 }),
  monthlyBudget: decimal('monthly_budget', { precision: 12, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    nameIdx: uniqueIndex('departments_name_idx').on(table.name),
  };
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  firstName: varchar('first_name', { length: 255 }),
  lastName: varchar('last_name', { length: 255 }),
  departmentId: uuid('department_id'),
  role: userRoleEnum('role').default('employee'),
  isActive: boolean('is_active').default(true),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    emailIdx: uniqueIndex('users_email_idx').on(table.email),
  };
});

export const requests = pgTable('requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  requesterId: uuid('requester_id').notNull(),
  departmentId: uuid('department_id').notNull(),
  status: requestStatusEnum('status').default('pending'),
  priority: priorityEnum('priority').default('medium'),
  requestedDate: timestamp('requested_date').defaultNow(),
  requiredDate: date('required_date'),
  approvedBy: uuid('approved_by'),
  approvedDate: timestamp('approved_date'),
  totalCost: decimal('total_cost', { precision: 10, scale: 2 }),
  notes: text('notes'),
}, (table) => {
  return {
    fkRequesterId: foreignKey({
      columns: [table.requesterId],
      foreignColumns: [users.id],
      name: 'requests_requester_id_fkey'
    }),
    fkDepartmentId: foreignKey({
      columns: [table.departmentId],
      foreignColumns: [departments.id],
      name: 'requests_department_id_fkey'
    }),
    fkApprovedBy: foreignKey({
      columns: [table.approvedBy],
      foreignColumns: [users.id],
      name: 'requests_approved_by_fkey'
    }),
  };
});

export const requestItems = pgTable('request_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  requestId: uuid('request_id').notNull(),
  productId: uuid('product_id').notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }),
}, (table) => {
  return {
    fkRequestId: foreignKey({
      columns: [table.requestId],
      foreignColumns: [requests.id],
      name: 'request_items_request_id_fkey'
    }),
    fkProductId: foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: 'request_items_product_id_fkey'
    }),
  };
});

// Relations
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parentCategory: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  subcategories: many(categories),
  products: many(products),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  supplier: one(suppliers, {
    fields: [products.supplierId],
    references: [suppliers.id],
  }),
  inventory: many(inventory),
  requestItems: many(requestItems),
}));

export const locationsRelations = relations(locations, ({ many }) => ({
  inventory: many(inventory),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
  location: one(locations, {
    fields: [inventory.locationId],
    references: [locations.id],
  }),
}));

export const departmentsRelations = relations(departments, ({ one, many }) => ({
  manager: one(users, {
    fields: [departments.managerId],
    references: [users.id],
  }),
  users: many(users),
  requests: many(requests),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  department: one(departments, {
    fields: [users.departmentId],
    references: [departments.id],
  }),
  requests: many(requests, {
    relationName: 'requester',
  }),
  approvedRequests: many(requests, {
    relationName: 'approver',
  }),
  departmentsManaged: many(departments, {
    relationName: 'manager',
  }),
}));

export const requestsRelations = relations(requests, ({ one, many }) => ({
  requester: one(users, {
    fields: [requests.requesterId],
    references: [users.id],
    relationName: 'requester',
  }),
  department: one(departments, {
    fields: [requests.departmentId],
    references: [departments.id],
  }),
  approver: one(users, {
    fields: [requests.approvedBy],
    references: [users.id],
    relationName: 'approver',
  }),
  items: many(requestItems),
}));

export const requestItemsRelations = relations(requestItems, ({ one }) => ({
  request: one(requests, {
    fields: [requestItems.requestId],
    references: [requests.id],
  }),
  product: one(products, {
    fields: [requestItems.productId],
    references: [products.id],
  }),
}));

// Database connection
export type Database = {
  categories: typeof categories.$inferSelect;
  suppliers: typeof suppliers.$inferSelect;
  products: typeof products.$inferSelect;
  locations: typeof locations.$inferSelect;
  inventory: typeof inventory.$inferSelect;
  departments: typeof departments.$inferSelect;
  users: typeof users.$inferSelect;
  requests: typeof requests.$inferSelect;
  requestItems: typeof requestItems.$inferSelect;
};