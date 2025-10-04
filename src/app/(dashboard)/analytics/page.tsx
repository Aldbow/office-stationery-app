"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  Users,
  Calendar,
  Download
} from "lucide-react";

// Mock data for charts
const monthlyUsageData = [
  { month: 'Jan', pens: 45, paper: 23, notes: 32, clips: 15 },
  { month: 'Feb', pens: 52, paper: 18, notes: 28, clips: 12 },
  { month: 'Mar', pens: 48, paper: 25, notes: 35, clips: 18 },
  { month: 'Apr', pens: 78, paper: 32, notes: 42, clips: 22 },
  { month: 'May', pens: 65, paper: 28, notes: 38, clips: 20 },
  { month: 'Jun', pens: 90, paper: 35, notes: 50, clips: 25 },
];

const departmentUsageData = [
  { department: 'Marketing', value: 35 },
  { department: 'IT', value: 25 },
  { department: 'Finance', value: 20 },
  { department: 'HR', value: 15 },
  { department: 'Sales', value: 5 },
];

const COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#0891b2'];

const requestStatusData = [
  { name: 'Pending', value: 12 },
  { name: 'Approved', value: 45 },
  { name: 'Rejected', value: 8 },
  { name: 'Fulfilled', value: 67 },
];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [dateRange]);

  // Calculate stats
  const totalRequests = 132;
  const pendingRequests = 12;
  const approvalRate = 85; // percent
  const avgProcessingTime = 2.5; // days

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics & Reporting</h1>
        <p className="text-muted-foreground">
          Track usage patterns, departmental consumption, and request trends
        </p>
      </div>

      {/* Date Range Selector */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex space-x-2">
          <Button
            variant={dateRange === "week" ? "default" : "outline"}
            onClick={() => setDateRange("week")}
            size="sm"
          >
            This Week
          </Button>
          <Button
            variant={dateRange === "month" ? "default" : "outline"}
            onClick={() => setDateRange("month")}
            size="sm"
          >
            This Month
          </Button>
          <Button
            variant={dateRange === "quarter" ? "default" : "outline"}
            onClick={() => setDateRange("quarter")}
            size="sm"
          >
            This Quarter
          </Button>
          <Button
            variant={dateRange === "year" ? "default" : "outline"}
            onClick={() => setDateRange("year")}
            size="sm"
          >
            This Year
          </Button>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
            <p className="text-xs text-muted-foreground">+12% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests}</div>
            <p className="text-xs text-muted-foreground">2 urgent requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvalRate}%</div>
            <p className="text-xs text-muted-foreground">+5% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Processing Time</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgProcessingTime} days</div>
            <p className="text-xs text-muted-foreground">-0.3 from last period</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Usage Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Usage Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center">
                Loading chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyUsageData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="pens" name="Ballpoint Pens" fill="#2563eb" />
                  <Bar dataKey="paper" name="A4 Paper" fill="#059669" />
                  <Bar dataKey="notes" name="Sticky Notes" fill="#d97706" />
                  <Bar dataKey="clips" name="Paper Clips" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Department Usage Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Department Consumption</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center">
                Loading chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={departmentUsageData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {departmentUsageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Request Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Request Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-[300px] flex items-center justify-center">
                Loading chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={requestStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" name="Requests">
                    {requestStatusData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={
                          entry.name === 'Pending' ? '#f59e0b' : 
                          entry.name === 'Approved' ? '#10b981' : 
                          entry.name === 'Rejected' ? '#ef4444' : 
                          '#3b82f6'
                        } 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Items */}
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Ballpoint Pens</h3>
                  <p className="text-sm text-gray-500">Only 5 left (min: 20)</p>
                </div>
                <Badge variant="destructive">Reorder Needed</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">A4 Paper</h3>
                  <p className="text-sm text-gray-500">Only 12 left (min: 15)</p>
                </div>
                <Badge variant="warning">Low Stock</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Paper Clips</h3>
                  <p className="text-sm text-gray-500">Only 3 left (min: 10)</p>
                </div>
                <Badge variant="destructive">Reorder Needed</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Highlighters</h3>
                  <p className="text-sm text-gray-500">Only 7 left (min: 12)</p>
                </div>
                <Badge variant="warning">Low Stock</Badge>
              </div>
              
              <div className="flex justify-end pt-4">
                <Button variant="outline">
                  View Full Inventory
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department-wise Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Department-wise Request Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requests</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg. Processing Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Approval Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">Marketing</td>
                  <td className="px-6 py-4 whitespace-nowrap">28</td>
                  <td className="px-6 py-4 whitespace-nowrap">$450.20</td>
                  <td className="px-6 py-4 whitespace-nowrap">1.8 days</td>
                  <td className="px-6 py-4 whitespace-nowrap">89%</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">IT</td>
                  <td className="px-6 py-4 whitespace-nowrap">22</td>
                  <td className="px-6 py-4 whitespace-nowrap">$285.50</td>
                  <td className="px-6 py-4 whitespace-nowrap">2.2 days</td>
                  <td className="px-6 py-4 whitespace-nowrap">92%</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">Finance</td>
                  <td className="px-6 py-4 whitespace-nowrap">19</td>
                  <td className="px-6 py-4 whitespace-nowrap">$180.75</td>
                  <td className="px-6 py-4 whitespace-nowrap">2.0 days</td>
                  <td className="px-6 py-4 whitespace-nowrap">87%</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">HR</td>
                  <td className="px-6 py-4 whitespace-nowrap">17</td>
                  <td className="px-6 py-4 whitespace-nowrap">$135.30</td>
                  <td className="px-6 py-4 whitespace-nowrap">1.5 days</td>
                  <td className="px-6 py-4 whitespace-nowrap">95%</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">Sales</td>
                  <td className="px-6 py-4 whitespace-nowrap">15</td>
                  <td className="px-6 py-4 whitespace-nowrap">$98.40</td>
                  <td className="px-6 py-4 whitespace-nowrap">2.4 days</td>
                  <td className="px-6 py-4 whitespace-nowrap">82%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}