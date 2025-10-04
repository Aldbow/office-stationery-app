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
  AlertTriangle, 
  ArrowUpDown,
  MoreHorizontal,
  Edit,
  Trash
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  locationName: string;
  quantity: number;
  reservedQuantity: number;
  productMinStock: number;
  productReorderPoint: number;
  lastUpdated: string;
}

const inventoryColumns: ColumnDef<InventoryItem>[] = [
  {
    accessorKey: "productName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Product
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="font-medium">{row.original.productName}</div>
    ),
  },
  {
    accessorKey: "productSku",
    header: "SKU",
  },
  {
    accessorKey: "locationName",
    header: "Location",
  },
  {
    accessorKey: "quantity",
    header: "Available",
    cell: ({ row }) => (
      <div className="flex items-center">
        <StockLevelIndicator 
          current={row.original.quantity} 
          min={row.original.productMinStock} 
          max={row.original.productReorderPoint * 3} // Just for visualization
        />
      </div>
    ),
  },
  {
    accessorKey: "reservedQuantity",
    header: "Reserved",
  },
  {
    accessorKey: "lastUpdated",
    header: "Last Updated",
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

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Simulate fetching inventory data
  useEffect(() => {
    // In a real app, you would fetch this from your API
    const mockInventory: InventoryItem[] = [
      {
        id: "1",
        productId: "p1",
        productName: "Ballpoint Pens",
        productSku: "PEN-BP-001",
        locationName: "Main Warehouse",
        quantity: 45,
        reservedQuantity: 5,
        productMinStock: 20,
        productReorderPoint: 30,
        lastUpdated: "2023-06-15",
      },
      {
        id: "2",
        productId: "p2",
        productName: "A4 Paper",
        productSku: "PAPER-A4-001",
        locationName: "Storage Room B",
        quantity: 12,
        reservedQuantity: 3,
        productMinStock: 15,
        productReorderPoint: 25,
        lastUpdated: "2023-06-14",
      },
      {
        id: "3",
        productId: "p3",
        productName: "Sticky Notes",
        productSku: "NOTE-001",
        locationName: "Main Warehouse",
        quantity: 28,
        reservedQuantity: 2,
        productMinStock: 25,
        productReorderPoint: 40,
        lastUpdated: "2023-06-13",
      },
      {
        id: "4",
        productId: "p4",
        productName: "Paper Clips",
        productSku: "CLIP-001",
        locationName: "Front Desk",
        quantity: 5,
        reservedQuantity: 0,
        productMinStock: 10,
        productReorderPoint: 15,
        lastUpdated: "2023-06-12",
      },
      {
        id: "5",
        productId: "p5",
        productName: "Highlighters",
        productSku: "HL-001",
        locationName: "Main Warehouse",
        quantity: 18,
        reservedQuantity: 2,
        productMinStock: 12,
        productReorderPoint: 20,
        lastUpdated: "2023-06-11",
      },
    ];

    setTimeout(() => {
      setInventory(mockInventory);
      setIsLoading(false);
    }, 500);
  }, []);

  // Filter inventory based on search query
  const filteredInventory = inventory.filter(item => 
    item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.productSku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.locationName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
        <p className="text-muted-foreground">
          Track and manage your office stationery stock levels
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventory.length}</div>
            <p className="text-xs text-muted-foreground">+5 since last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {inventory.filter(item => item.quantity <= item.productMinStock).length}
            </div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {inventory.filter(item => item.quantity === 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Urgently needed</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <Search 
          placeholder="Search inventory by product name, SKU, or location..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
        />
        <div className="flex gap-2">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Stock
          </Button>
          <Button variant="outline">
            <Package className="h-4 w-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Current Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={inventoryColumns}
            data={filteredInventory}
            searchPlaceholder="Search inventory..."
            searchField="productName"
            onAddNew={() => console.log("Add new inventory")}
            addNewLabel="Add Inventory"
          />
        </CardContent>
      </Card>

      {/* Low Stock Alert Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Low Stock Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {inventory
              .filter(item => item.quantity <= item.productMinStock && item.quantity > 0)
              .map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">{item.productName}</h3>
                    <p className="text-sm text-muted-foreground">{item.locationName}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StockLevelIndicator 
                      current={item.quantity} 
                      min={item.productMinStock} 
                      showIcon={true}
                    />
                    <Button variant="outline" size="sm">
                      Create Reorder
                    </Button>
                  </div>
                </div>
              ))}
            
            {inventory.filter(item => item.quantity <= item.productMinStock && item.quantity > 0).length === 0 && (
              <p className="text-center py-8 text-muted-foreground">
                No low stock items at this time.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}