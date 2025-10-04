"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import { Search } from "@/components/ui/search";
import { 
  ShoppingCart, 
  Plus, 
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  ArrowUpDown,
  MoreHorizontal,
  Edit
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

interface RequestItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

interface Request {
  id: string;
  requesterName: string;
  departmentName: string;
  status: 'pending' | 'approved' | 'rejected' | 'fulfilled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  requestedDate: string;
  requiredDate?: string;
  totalCost?: number;
  notes?: string;
  approverName?: string;
  approvedDate?: string;
  items: RequestItem[];
}

const requestColumns: ColumnDef<Request>[] = [
  {
    accessorKey: "requesterName",
    header: "Requester",
  },
  {
    accessorKey: "departmentName",
    header: "Department",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge 
        variant={
          row.original.status === 'pending' ? 'pending' : 
          row.original.status === 'approved' ? 'approved' : 
          row.original.status === 'rejected' ? 'rejected' : 'success'
        }
      >
        {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
      </Badge>
    ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <Badge 
        variant={
          row.original.priority === 'urgent' ? 'critical' : 
          row.original.priority === 'high' ? 'warning' : 
          row.original.priority === 'medium' ? 'info' : 'default'
        }
      >
        {row.original.priority.charAt(0).toUpperCase() + row.original.priority.slice(1)}
      </Badge>
    ),
  },
  {
    accessorKey: "requestedDate",
    header: "Requested",
  },
  {
    accessorKey: "totalCost",
    header: "Total Cost",
    cell: ({ row }) => (
      <div>${row.original.totalCost?.toFixed(2) || '0.00'}</div>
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

export default function RequestsPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate fetching requests data
  useEffect(() => {
    // In a real app, you would fetch this from your API
    const mockRequests: Request[] = [
      {
        id: "1",
        requesterName: "John Smith",
        departmentName: "Marketing",
        status: "pending",
        priority: "high",
        requestedDate: "2023-06-15",
        totalCost: 45.99,
        notes: "Needed for client presentation",
        items: [
          { id: "1-1", productId: "p1", productName: "Ballpoint Pens", quantity: 10, unitPrice: 0.49, totalPrice: 4.90 },
          { id: "1-2", productId: "p2", productName: "A4 Paper", quantity: 2, unitPrice: 5.99, totalPrice: 11.98 },
          { id: "1-3", productId: "p3", productName: "Sticky Notes", quantity: 5, unitPrice: 2.49, totalPrice: 12.45 }
        ]
      },
      {
        id: "2",
        requesterName: "Sarah Johnson",
        departmentName: "IT",
        status: "approved",
        priority: "medium",
        requestedDate: "2023-06-14",
        totalCost: 32.45,
        approverName: "Michael Brown",
        approvedDate: "2023-06-14",
        items: [
          { id: "2-1", productId: "p4", productName: "Paper Clips", quantity: 3, unitPrice: 1.29, totalPrice: 3.87 },
          { id: "2-2", productId: "p5", productName: "Highlighters", quantity: 8, unitPrice: 1.79, totalPrice: 14.32 }
        ]
      },
      {
        id: "3",
        requesterName: "Michael Brown",
        departmentName: "Finance",
        status: "fulfilled",
        priority: "low",
        requestedDate: "2023-06-14",
        totalCost: 28.90,
        approverName: "David Wilson",
        approvedDate: "2023-06-14",
        items: [
          { id: "3-1", productId: "p1", productName: "Ballpoint Pens", quantity: 15, unitPrice: 0.49, totalPrice: 7.35 },
          { id: "3-2", productId: "p2", productName: "A4 Paper", quantity: 3, unitPrice: 5.99, totalPrice: 17.97 }
        ]
      },
      {
        id: "4",
        requesterName: "Emily Davis",
        departmentName: "HR",
        status: "pending",
        priority: "urgent",
        requestedDate: "2023-06-13",
        totalCost: 89.50,
        notes: "Urgent hiring event supplies",
        items: [
          { id: "4-1", productId: "p3", productName: "Sticky Notes", quantity: 12, unitPrice: 2.49, totalPrice: 29.88 },
          { id: "4-2", productId: "p1", productName: "Ballpoint Pens", quantity: 20, unitPrice: 0.49, totalPrice: 9.80 },
          { id: "4-3", productId: "p5", productName: "Highlighters", quantity: 15, unitPrice: 1.79, totalPrice: 26.85 },
          { id: "4-4", productId: "p2", productName: "A4 Paper", quantity: 2, unitPrice: 5.99, totalPrice: 11.98 }
        ]
      },
      {
        id: "5",
        requesterName: "David Wilson",
        departmentName: "Sales",
        status: "rejected",
        priority: "medium",
        requestedDate: "2023-06-12",
        totalCost: 15.75,
        approverName: "Sarah Johnson",
        approvedDate: "2023-06-13",
        notes: "Request exceeds departmental budget",
        items: [
          { id: "5-1", productId: "p4", productName: "Paper Clips", quantity: 5, unitPrice: 1.29, totalPrice: 6.45 },
          { id: "5-2", productId: "p3", productName: "Sticky Notes", quantity: 2, unitPrice: 2.49, totalPrice: 4.98 }
        ]
      },
    ];

    setTimeout(() => {
      setRequests(mockRequests);
      setIsLoading(false);
    }, 500);
  }, []);

  // Filter requests based on search query and status filter
  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.requesterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.departmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.items.some(item => 
        item.productName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    const matchesStatus = !statusFilter || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    fulfilled: requests.filter(r => r.status === 'fulfilled').length,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Request Management</h1>
        <p className="text-muted-foreground">
          Manage and process office stationery requests
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.all}</div>
            <p className="text-xs text-muted-foreground">+3 since yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.pending}</div>
            <p className="text-xs text-muted-foreground">awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.approved}</div>
            <p className="text-xs text-muted-foreground">ready for fulfillment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.rejected}</div>
            <p className="text-xs text-muted-foreground">not approved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fulfilled</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.fulfilled}</div>
            <p className="text-xs text-muted-foreground">completed orders</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!statusFilter ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(null)}
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'pending' ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter('pending')}
          >
            Pending ({statusCounts.pending})
          </Button>
          <Button
            variant={statusFilter === 'approved' ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter('approved')}
          >
            Approved ({statusCounts.approved})
          </Button>
          <Button
            variant={statusFilter === 'rejected' ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter('rejected')}
          >
            Rejected ({statusCounts.rejected})
          </Button>
          <Button
            variant={statusFilter === 'fulfilled' ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter('fulfilled')}
          >
            Fulfilled ({statusCounts.fulfilled})
          </Button>
        </div>
        
        <Search 
          placeholder="Search requests by requester, department, or product..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
        />
        
        <div className="flex gap-2">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={requestColumns}
            data={filteredRequests}
            searchPlaceholder="Search requests..."
            searchField="requesterName"
            onAddNew={() => console.log("Add new request")}
            addNewLabel="Create Request"
          />
        </CardContent>
      </Card>

      {/* Request Details Example */}
      <Card>
        <CardHeader>
          <CardTitle>Request Details Example</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Request #1 - John Smith (Marketing)</h3>
              <div className="flex gap-2">
                <Badge variant="pending">Pending</Badge>
                <Badge variant="warning">High</Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Requested Date: June 15, 2023</p>
                <p className="text-sm text-muted-foreground">Required Date: June 20, 2023</p>
                <p className="text-sm text-muted-foreground">Notes: Needed for client presentation</p>
              </div>
              <div className="text-right">
                <p className="font-medium">Total: $45.99</p>
              </div>
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">Ballpoint Pens</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">10</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$0.49</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$4.90</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">A4 Paper</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">2</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$5.99</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$11.98</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium">Sticky Notes</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">5</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$2.49</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$12.45</td>
                  </tr>
                  <tr className="bg-gray-50 font-medium">
                    <td className="px-4 py-2 whitespace-nowrap text-sm">Total</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm"></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm"></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">$29.33</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline">Reject</Button>
              <Button>Approve</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}