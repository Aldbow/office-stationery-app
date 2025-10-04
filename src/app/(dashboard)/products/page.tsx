"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import { StockLevelIndicator } from "@/components/ui/stock-level-indicator";
import { Search } from "@/components/ui/search";
import { 
  Package, 
  Plus, 
  Edit,
  MoreHorizontal,
  AlertTriangle,
  ArrowUpDown
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { ProductForm } from "@/components/forms/product-form";

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  unitPrice: number;
  minStockLevel: number;
  reorderPoint: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  categoryName: string;
  supplierName: string;
}

const productColumns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="font-medium">{row.original.name}</div>
    ),
  },
  {
    accessorKey: "sku",
    header: "SKU",
  },
  {
    accessorKey: "categoryName",
    header: "Category",
  },
  {
    accessorKey: "unitPrice",
    header: "Price",
    cell: ({ row }) => (
      <div>${row.original.unitPrice?.toFixed(2) || '0.00'}</div>
    ),
  },
  {
    accessorKey: "minStockLevel",
    header: "Min Stock",
  },
  {
    accessorKey: "reorderPoint",
    header: "Reorder Point",
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "success" : "destructive"}>
        {row.original.isActive ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return (
        <div className="flex space-x-2">
          <Button variant="ghost" size="icon">
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      )
    },
  },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate fetching products data
  useEffect(() => {
    // In a real app, you would fetch this from your API
    const mockProducts: Product[] = [
      {
        id: "1",
        name: "Ballpoint Pens",
        sku: "PEN-BP-001",
        description: "Blue ink ballpoint pens, medium tip",
        unitPrice: 0.49,
        minStockLevel: 20,
        reorderPoint: 30,
        isActive: true,
        createdAt: "2023-01-15",
        updatedAt: "2023-06-10",
        categoryName: "Writing Supplies",
        supplierName: "Office Supplies Co."
      },
      {
        id: "2",
        name: "A4 Paper",
        sku: "PAPER-A4-001",
        description: "80gsm A4 white paper, 500 sheets per ream",
        unitPrice: 5.99,
        minStockLevel: 10,
        reorderPoint: 20,
        isActive: true,
        createdAt: "2023-02-20",
        updatedAt: "2023-06-05",
        categoryName: "Paper & Printing",
        supplierName: "Paper Direct Ltd."
      },
      {
        id: "3",
        name: "Sticky Notes",
        sku: "NOTE-001",
        description: "3x3 inch yellow sticky notes",
        unitPrice: 2.49,
        minStockLevel: 15,
        reorderPoint: 25,
        isActive: true,
        createdAt: "2023-03-10",
        updatedAt: "2023-05-22",
        categoryName: "Office Accessories",
        supplierName: "Office Essentials Inc."
      },
      {
        id: "4",
        name: "Paper Clips",
        sku: "CLIP-001",
        description: "Standard paper clips, box of 100",
        unitPrice: 1.29,
        minStockLevel: 5,
        reorderPoint: 10,
        isActive: true,
        createdAt: "2023-01-30",
        updatedAt: "2023-06-12",
        categoryName: "Desk Accessories",
        supplierName: "Office Supplies Co."
      },
      {
        id: "5",
        name: "Highlighters",
        sku: "HL-001",
        description: "Yellow highlighters, chisel tip",
        unitPrice: 1.79,
        minStockLevel: 12,
        reorderPoint: 20,
        isActive: true,
        createdAt: "2023-04-05",
        updatedAt: "2023-06-08",
        categoryName: "Writing Supplies",
        supplierName: "Stationery World"
      },
    ];

    setTimeout(() => {
      setProducts(mockProducts);
      setIsLoading(false);
    }, 500);
  }, []);

  // Filter products based on search query
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddProduct = (data: any) => {
    console.log("Adding product:", data);
    setIsAddingProduct(false);
    // Here you would make an API call to add the product
    // and then update the products list
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Product Management</h1>
        <p className="text-muted-foreground">
          Manage your office stationery catalog and inventory
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">Available for requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => {
                // In a real app, we would get actual stock levels from inventory
                // For now, we'll simulate based on min stock level
                return p.minStockLevel > 0; // Using min stock as a proxy for actual stock issues
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <Search 
          placeholder="Search products by name, SKU, or category..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
        />
        <div className="flex gap-2">
          <Button onClick={() => setIsAddingProduct(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Product Table */}
      <Card>
        <CardHeader>
          <CardTitle>Product Catalog</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={productColumns}
            data={filteredProducts}
            searchPlaceholder="Search products..."
            searchField="name"
            onAddNew={() => setIsAddingProduct(true)}
            addNewLabel="Add Product"
          />
        </CardContent>
      </Card>

      {/* Add Product Form Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Add New Product</h2>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsAddingProduct(false)}
                >
                  X
                </Button>
              </div>
              <ProductForm 
                onSubmit={handleAddProduct} 
                submitLabel="Add Product" 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}