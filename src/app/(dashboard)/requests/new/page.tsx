"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Minus,
  Package,
  ShoppingCart,
  Search,
  X
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  unitPrice: number;
  minStockLevel: number;
  currentStock: number;
}

interface RequestItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export default function NewRequestPage() {
  const [requester, setRequester] = useState("John Smith");
  const [department, setDepartment] = useState("Marketing");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [requiredDate, setRequiredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<RequestItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [availableProducts] = useState<Product[]>([
    {
      id: "p1",
      name: "Ballpoint Pens",
      sku: "PEN-BP-001",
      unitPrice: 0.49,
      minStockLevel: 20,
      currentStock: 45
    },
    {
      id: "p2",
      name: "A4 Paper",
      sku: "PAPER-A4-001",
      unitPrice: 5.99,
      minStockLevel: 10,
      currentStock: 12
    },
    {
      id: "p3",
      name: "Sticky Notes",
      sku: "NOTE-001",
      unitPrice: 2.49,
      minStockLevel: 15,
      currentStock: 28
    },
    {
      id: "p4",
      name: "Paper Clips",
      sku: "CLIP-001",
      unitPrice: 1.29,
      minStockLevel: 5,
      currentStock: 5
    },
    {
      id: "p5",
      name: "Highlighters",
      sku: "HL-001",
      unitPrice: 1.79,
      minStockLevel: 12,
      currentStock: 18
    }
  ]);

  // Handle product search
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }

    const results = availableProducts.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setSearchResults(results);
  }, [searchQuery, availableProducts]);

  const handleAddItem = (product: Product) => {
    // Check if item already exists in the cart
    const existingItemIndex = items.findIndex(item => item.productId === product.id);
    
    if (existingItemIndex !== -1) {
      // Update quantity if already exists
      const updatedItems = [...items];
      updatedItems[existingItemIndex].quantity += 1;
      updatedItems[existingItemIndex].totalPrice = 
        updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].unitPrice;
      setItems(updatedItems);
    } else {
      // Add new item
      const newItem: RequestItem = {
        id: product.id,
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.unitPrice,
        totalPrice: product.unitPrice
      };
      setItems([...items, newItem]);
    }

    // Clear search
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    if (quantity < 1) return; // Prevent quantity from going below 1

    const updatedItems = items.map(item => {
      if (item.id === id) {
        const newQuantity = Math.min(quantity, 100); // Limit to 100 per item
        return {
          ...item,
          quantity: newQuantity,
          totalPrice: newQuantity * item.unitPrice
        };
      }
      return item;
    });

    setItems(updatedItems);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({
      requester,
      department,
      priority,
      requiredDate,
      notes,
      items,
      total: calculateTotal()
    });
    alert("Request submitted successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create New Request</h1>
        <p className="text-muted-foreground">
          Submit a request for office stationery supplies
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Request Details */}
        <Card>
          <CardHeader>
            <CardTitle>Request Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Requester</Label>
                <Input value={requester} onChange={(e) => setRequester(e.target.value)} />
              </div>
              <div>
                <Label>Department</Label>
                <Input value={department} onChange={(e) => setDepartment(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(value: any) => setPriority(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Required Date</Label>
                <Input 
                  type="date" 
                  value={requiredDate} 
                  onChange={(e) => setRequiredDate(e.target.value)} 
                />
              </div>
              <div>
                <Label>Request Status</Label>
                <div className="pt-2">
                  <Badge variant="pending">Pending</Badge>
                </div>
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea 
                placeholder="Additional information about your request..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Add Items */}
        <Card>
          <CardHeader>
            <CardTitle>Add Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <div className="flex items-center border rounded-lg px-3 py-2">
                <Search className="h-4 w-4 text-gray-400 mr-2" />
                <Input
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 focus-visible:ring-0"
                />
              </div>
              
              {searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {searchResults.map(product => (
                    <div 
                      key={product.id}
                      className="p-3 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                      onClick={() => handleAddItem(product)}
                    >
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.sku}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">${product.unitPrice.toFixed(2)}</div>
                        <div className="text-sm">
                          <span className={product.currentStock <= product.minStockLevel ? "text-red-600" : "text-green-600"}>
                            {product.currentStock} in stock
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Selected Items */}
        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Selected Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Package className="h-5 w-5 text-gray-400" />
                      <div>
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-sm text-gray-500">${item.unitPrice.toFixed(2)} each</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center border rounded">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="px-2 py-1">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="w-24 text-right font-medium">
                        ${item.totalPrice.toFixed(2)}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                <div className="pt-4 border-t flex justify-end">
                  <div className="w-48">
                    <div className="flex justify-between py-2">
                      <span>Total:</span>
                      <span className="font-bold">${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  );
}