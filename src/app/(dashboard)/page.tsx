"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StockLevelIndicator } from "@/components/ui/stock-level-indicator";
import { useAppUser } from "@/lib/auth";
import { 
  Package, 
  ShoppingCart, 
  Users, 
  AlertTriangle, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { useEffect, useState } from "react";

interface DashboardStats {
  totalProducts: number;
  totalRequests: number;
  pendingRequests: number;
  lowStockItems: number;
}

interface RequestSummary {
  id: string;
  requester: string;
  department: string;
  status: 'pending' | 'approved' | 'rejected' | 'fulfilled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  date: string;
  items: number;
}

interface LowStockItem {
  id: string;
  name: string;
  currentStock: number;
  minStock: number;
}

export default function DashboardPage() {
  const { user, isLoaded, hasRole } = useAppUser();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<RequestSummary[]>([]);
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);

  useEffect(() => {
    // Simulate API calls to get dashboard data
    // In a real app, you would fetch this from your API
    setStats({
      totalProducts: 142,
      totalRequests: 89,
      pendingRequests: 12,
      lowStockItems: 7
    });

    setRecentRequests([
      {
        id: '1',
        requester: 'John Smith',
        department: 'Marketing',
        status: 'pending',
        priority: 'high',
        date: '2023-06-15',
        items: 5
      },
      {
        id: '2',
        requester: 'Sarah Johnson',
        department: 'IT',
        status: 'approved',
        priority: 'medium',
        date: '2023-06-14',
        items: 3
      },
      {
        id: '3',
        requester: 'Michael Brown',
        department: 'Finance',
        status: 'fulfilled',
        priority: 'low',
        date: '2023-06-14',
        items: 2
      },
      {
        id: '4',
        requester: 'Emily Davis',
        department: 'HR',
        status: 'pending',
        priority: 'urgent',
        date: '2023-06-13',
        items: 8
      },
      {
        id: '5',
        requester: 'David Wilson',
        department: 'Sales',
        status: 'rejected',
        priority: 'medium',
        date: '2023-06-12',
        items: 4
      }
    ]);

    setLowStockItems([
      { id: '1', name: 'Ballpoint Pens', currentStock: 5, minStock: 20 },
      { id: '2', name: 'A4 Paper', currentStock: 8, minStock: 15 },
      { id: '3', name: 'Sticky Notes', currentStock: 12, minStock: 25 },
      { id: '4', name: 'Paper Clips', currentStock: 3, minStock: 10 },
      { id: '5', name: 'Highlighters', currentStock: 7, minStock: 12 }
    ]);
  }, []);

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.firstName}!</h1>
        <p className="text-muted-foreground">
          Here's what's happening with your office stationery inventory today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRequests || 0}</div>
            <p className="text-xs text-muted-foreground">+12% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pendingRequests || 0}</div>
            <p className="text-xs text-muted-foreground">2 urgent requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.lowStockItems || 0}</div>
            <p className="text-xs text-muted-foreground">+1 since yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity and Low Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{request.requester}</p>
                    <p className="text-sm text-muted-foreground">{request.department}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={request.status === 'pending' ? 'pending' : 
                               request.status === 'approved' ? 'approved' : 
                               request.status === 'rejected' ? 'rejected' : 'success'}
                    >
                      {request.status}
                    </Badge>
                    <Badge 
                      variant={request.priority === 'urgent' ? 'critical' : 
                               request.priority === 'high' ? 'warning' : 
                               request.priority === 'medium' ? 'info' : 'default'}
                    >
                      {request.priority}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{request.date}</span>
                    <span className="text-sm">({request.items} items)</span>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View All Requests
            </Button>
          </CardContent>
        </Card>

        {/* Low Stock Items */}
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <StockLevelIndicator 
                      current={item.currentStock} 
                      min={item.minStock} 
                      status="low"
                      showIcon={false}
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    Reorder
                  </Button>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View Full Inventory
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Button>
              <Package className="h-4 w-4 mr-2" />
              Add Product
            </Button>
            <Button>
              <ShoppingCart className="h-4 w-4 mr-2" />
              New Request
            </Button>
            <Button variant="outline">
              <TrendingUp className="h-4 w-4 mr-2" />
              View Reports
            </Button>
            <Button variant="outline">
              <AlertTriangle className="h-4 w-4 mr-2" />
              All Alerts
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}