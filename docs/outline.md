# Office Stationery Management System - Project Outline

## Project Overview

### Repository Structure
```
office-stationery-management/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Authentication routes
│   │   ├── (dashboard)/        # Main application routes
│   │   ├── api/                # API routes
│   │   ├── globals.css         # Global styles
│   │   └── layout.tsx          # Root layout
│   ├── components/             # React components
│   │   ├── ui/                 # Reusable UI components
│   │   ├── forms/              # Form components
│   │   ├── tables/             # Table components
│   │   └── charts/             # Chart components
│   ├── lib/                    # Utility functions and configurations
│   │   ├── db/                 # Database configuration
│   │   ├── auth/               # Authentication utilities
│   │   └── utils/              # Helper functions
│   ├── hooks/                  # Custom React hooks
│   ├── schemas/                # Zod validation schemas
│   ├── types/                  # TypeScript type definitions
│   └── middleware.ts           # Next.js middleware
├── drizzle/                    # Database migrations and schema
├── public/                     # Static assets
├── .env.local                  # Environment variables
├── next.config.js              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # Project dependencies
└── README.md                   # Project documentation
```

## Core Implementation Details

### 1. Database Schema (Drizzle ORM)

#### Main Tables
```typescript
// src/lib/db/schema/products.ts
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  sku: varchar('sku', { length: 100 }).unique().notNull(),
  categoryId: uuid('category_id').references(() => categories.id),
  description: text('description'),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  supplierId: uuid('supplier_id').references(() => suppliers.id),
  minStockLevel: integer('min_stock_level').default(0),
  reorderPoint: integer('reorder_point').default(0),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// src/lib/db/schema/inventory.ts
export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').references(() => products.id),
  locationId: uuid('location_id').references(() => locations.id),
  quantity: integer('quantity').notNull().default(0),
  reservedQuantity: integer('reserved_quantity').default(0),
  lastUpdated: timestamp('last_updated').defaultNow(),
});

// src/lib/db/schema/requests.ts
export const requests = pgTable('requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  requesterId: uuid('requester_id').references(() => users.id),
  departmentId: uuid('department_id').references(() => departments.id),
  status: requestStatusEnum('status').default('pending'),
  priority: priorityEnum('priority').default('medium'),
  requestedDate: timestamp('requested_date').defaultNow(),
  requiredDate: date('required_date'),
  approvedBy: uuid('approved_by').references(() => users.id),
  approvedDate: timestamp('approved_date'),
  totalCost: decimal('total_cost', { precision: 10, scale: 2 }),
  notes: text('notes'),
});
```

#### Relations
```typescript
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

export const requestsRelations = relations(requests, ({ one, many }) => ({
  requester: one(users, {
    fields: [requests.requesterId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [requests.departmentId],
    references: [departments.id],
  }),
  approver: one(users, {
    fields: [requests.approvedBy],
    references: [users.id],
  }),
  items: many(requestItems),
}));
```

### 2. Authentication System (NextAuth.js)

#### Configuration
```typescript
// src/lib/auth/config.ts
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        // Implement authentication logic
        const user = await validateCredentials(credentials);
        return user ? { id: user.id, email: user.email, role: user.role } : null;
      }
    })
  ],
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.departmentId = user.departmentId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub;
        session.user.role = token.role;
        session.user.departmentId = token.departmentId;
      }
      return session;
    }
  }
};
```

#### Middleware
```typescript
// src/middleware.ts
import { withAuth } from 'next-auth/middleware';

export default withAuth(
  function middleware(req) {
    // Role-based access control
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    if (path.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }
    
    if (path.startsWith('/manager') && !['admin', 'manager'].includes(token?.role)) {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    }
  }
);
```

### 3. API Routes Structure

#### Products API
```typescript
// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { insertProductSchema } from '@/schemas/product';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    
    const query = db.select().from(products);
    
    if (search) {
      query.where(ilike(products.name, `%${search}%`));
    }
    
    if (category) {
      query.where(eq(products.categoryId, category));
    }
    
    const results = await query.limit(limit).offset((page - 1) * limit);
    
    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertProductSchema.parse(body);
    
    const newProduct = await db.insert(products).values(validatedData).returning();
    
    return NextResponse.json(newProduct[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
```

#### Requests API
```typescript
// src/app/api/requests/route.ts
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const department = searchParams.get('department');
  
  let query = db.select().from(requests);
  
  // Role-based filtering
  if (session.user.role === 'employee') {
    query.where(eq(requests.requesterId, session.user.id));
  } else if (session.user.role === 'manager') {
    query.where(eq(requests.departmentId, session.user.departmentId));
  }
  
  if (status) {
    query.where(eq(requests.status, status as RequestStatus));
  }
  
  const results = await query;
  return NextResponse.json(results);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await request.json();
    const validatedData = createRequestSchema.parse(body);
    
    const newRequest = await db.insert(requests).values({
      ...validatedData,
      requesterId: session.user.id,
    }).returning();
    
    // Trigger approval workflow
    await triggerApprovalWorkflow(newRequest[0]);
    
    return NextResponse.json(newRequest[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }
}
```

### 4. Component Architecture

#### Reusable UI Components
```typescript
// src/components/ui/button.tsx
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-blue-600 text-white hover:bg-blue-700': variant === 'primary',
          'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50': variant === 'secondary',
          'bg-red-600 text-white hover:bg-red-700': variant === 'danger',
          'hover:bg-gray-100': variant === 'ghost',
        },
        {
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-base': size === 'md',
          'px-6 py-3 text-lg': size === 'lg',
        },
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner className="mr-2" size="sm" />}
      {children}
    </button>
  );
}
```

#### Data Table Component
```typescript
// src/components/ui/data-table.tsx
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  loading?: boolean;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData>({
  columns,
  data,
  loading,
  onRowClick,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-hidden bg-white rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className={cn(
                'hover:bg-gray-50',
                onRowClick && 'cursor-pointer'
              )}
              onClick={() => onRowClick?.(row.original)}
            >
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      {loading && (
        <div className="flex items-center justify-center p-8">
          <Spinner size="lg" />
        </div>
      )}
    </div>
  );
}
```

#### Search Component
```typescript
// src/components/ui/search.tsx
import { Search as SearchIcon, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';

interface SearchProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  debounceMs?: number;
}

export function Search({
  placeholder = 'Search...',
  value,
  onChange,
  onClear,
  debounceMs = 300,
}: SearchProps) {
  const [localValue, setLocalValue] = useState(value);
  const debouncedValue = useDebounce(localValue, debounceMs);

  useEffect(() => {
    onChange(debouncedValue);
  }, [debouncedValue, onChange]);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <div className="relative">
      <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      <input
        type="text"
        className="pl-10 pr-10 w-full rounded-lg border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
      />
      {localValue && (
        <button
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          onClick={() => {
            setLocalValue('');
            onClear?.();
          }}
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
```

### 5. State Management (Zustand)

#### Global Store
```typescript
// src/stores/global-store.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface GlobalStore {
  // UI State
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Data State
  selectedDepartment: string | null;
  dateRange: { from: Date; to: Date };
  
  // Actions
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setSelectedDepartment: (id: string | null) => void;
  setDateRange: (range: { from: Date; to: Date }) => void;
}

export const useGlobalStore = create<GlobalStore>()(
  devtools(
    persist(
      (set) => ({
        sidebarOpen: false,
        theme: 'light',
        selectedDepartment: null,
        dateRange: {
          from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          to: new Date(),
        },
        
        toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
        setTheme: (theme) => set({ theme }),
        setSelectedDepartment: (id) => set({ selectedDepartment: id }),
        setDateRange: (range) => set({ dateRange: range }),
      }),
      {
        name: 'global-store',
        partialize: (state) => ({
          theme: state.theme,
          selectedDepartment: state.selectedDepartment,
          dateRange: state.dateRange,
        }),
      }
    )
  )
);
```

#### Request Store
```typescript
// src/stores/request-store.ts
interface RequestStore {
  requests: Request[];
  loading: boolean;
  error: string | null;
  filters: {
    status: string | null;
    department: string | null;
    search: string;
  };
  
  // Actions
  fetchRequests: () => Promise<void>;
  createRequest: (data: CreateRequestData) => Promise<void>;
  updateRequest: (id: string, data: UpdateRequestData) => Promise<void>;
  setFilters: (filters: Partial<RequestStore['filters']>) => void;
}

export const useRequestStore = create<RequestStore>()(
  devtools((set, get) => ({
    requests: [],
    loading: false,
    error: null,
    filters: {
      status: null,
      department: null,
      search: '',
    },
    
    fetchRequests: async () => {
      set({ loading: true, error: null });
      try {
        const params = new URLSearchParams();
        const { filters } = get();
        
        if (filters.status) params.append('status', filters.status);
        if (filters.department) params.append('department', filters.department);
        if (filters.search) params.append('search', filters.search);
        
        const response = await fetch(`/api/requests?${params}`);
        const data = await response.json();
        
        set({ requests: data, loading: false });
      } catch (error) {
        set({ error: 'Failed to fetch requests', loading: false });
      }
    },
    
    createRequest: async (data) => {
      set({ loading: true });
      try {
        const response = await fetch('/api/requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (response.ok) {
          await get().fetchRequests();
        }
      } catch (error) {
        set({ error: 'Failed to create request' });
      } finally {
        set({ loading: false });
      }
    },
    
    setFilters: (filters) => {
      set((state) => ({
        filters: { ...state.filters, ...filters },
      }));
      get().fetchRequests();
    },
  }))
);
```

### 6. Custom Hooks

#### useDebounce Hook
```typescript
// src/hooks/use-debounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

#### useAuth Hook
```typescript
// src/hooks/use-auth.ts
import { useSession } from 'next-auth/react';

export function useAuth() {
  const { data: session, status } = useSession();
  
  return {
    user: session?.user,
    isAuthenticated: !!session,
    isLoading: status === 'loading',
    role: session?.user?.role,
    departmentId: session?.user?.departmentId,
  };
}
```

#### useApi Hook
```typescript
// src/hooks/use-api.ts
import { useState, useCallback } from 'react';

interface UseApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
}

export function useApi<T = any>(url: string, options: UseApiOptions = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (body?: any) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setData(result);
        return result;
      } else {
        setError(result.error || 'An error occurred');
        throw new Error(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, options]);

  return { data, loading, error, execute };
}
```

### 7. Validation Schemas

#### Product Schema
```typescript
// src/schemas/product.ts
import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Product name is required').max(255),
  sku: z.string().min(1, 'SKU is required').max(100),
  categoryId: z.string().uuid('Invalid category'),
  description: z.string().optional(),
  unitPrice: z.number().positive('Unit price must be positive'),
  supplierId: z.string().uuid('Invalid supplier'),
  minStockLevel: z.number().int().min(0, 'Minimum stock cannot be negative'),
  reorderPoint: z.number().int().min(0, 'Reorder point cannot be negative'),
  isActive: z.boolean().default(true),
});

export const insertProductSchema = productSchema.omit({ id: true });
export const updateProductSchema = productSchema.partial();

export type Product = z.infer<typeof productSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;
```

#### Request Schema
```typescript
// src/schemas/request.ts
export const createRequestSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().min(1, 'Quantity must be at least 1'),
    notes: z.string().optional(),
  })).min(1, 'At least one item is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  requiredDate: z.date().optional(),
  notes: z.string().optional(),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'fulfilled']),
  notes: z.string().optional(),
});
```

### 8. Page Components

#### Dashboard Page
```typescript
// src/app/(dashboard)/page.tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DashboardStats } from '@/components/dashboard/stats';
import { RecentRequests } from '@/components/dashboard/recent-requests';
import { LowStockAlerts } from '@/components/dashboard/low-stock-alerts';
import { QuickActions } from '@/components/dashboard/quick-actions';

export const metadata: Metadata = {
  title: 'Dashboard - Office Stationery Management',
  description: 'Manage your office stationery inventory and requests',
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <QuickActions />
      </div>
      
      <DashboardStats />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentRequests />
        <LowStockAlerts />
      </div>
    </div>
  );
}
```

#### Products Page
```typescript
// src/app/(dashboard)/products/page.tsx
import { DataTable } from '@/components/ui/data-table';
import { productColumns } from '@/components/products/columns';
import { ProductFilters } from '@/components/products/filters';
import { CreateProductDialog } from '@/components/products/create-dialog';

export default function ProductsPage() {
  const { data: products, loading, error } = useApi('/api/products');
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <CreateProductDialog />
      </div>
      
      <ProductFilters />
      
      <DataTable
        columns={productColumns}
        data={products || []}
        loading={loading}
      />
    </div>
  );
}
```

### 9. Deployment Configuration

#### Next.js Config
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['localhost'],
  },
  env: {
    DATABASE_URL: process.env.DATABASE_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  },
};

module.exports = nextConfig;
```

#### Environment Variables
```bash
# .env.local
DATABASE_URL="postgresql://username:password@localhost:5432/office_stationery_db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

### 10. Development Scripts

```json
// package.json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "drizzle-kit generate:pg",
    "db:migrate": "drizzle-kit push:pg",
    "db:studio": "drizzle-kit studio",
    "seed": "tsx src/lib/db/seed.ts",
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

## Implementation Phases

### Phase 1: Core Foundation (Weeks 1-3)
- Database setup and migrations
- Authentication system implementation
- Basic UI component library
- Core API routes

### Phase 2: Essential Features (Weeks 4-6)
- Product catalog management
- Request submission system
- Basic approval workflow
- Dashboard with key metrics

### Phase 3: Advanced Features (Weeks 7-9)
- Advanced analytics and reporting
- Email notifications
- Bulk operations
- Advanced search and filtering

### Phase 4: Polish and Optimization (Weeks 10-12)
- Performance optimization
- Advanced error handling
- Comprehensive testing
- Documentation and deployment

This project outline provides a comprehensive roadmap for building a robust, scalable office stationery management system using modern web technologies and best practices.