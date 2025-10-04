"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    lowStockNotification: true,
    reorderNotification: true,
    emailNotifications: true,
    autoApproveThreshold: 50, // amount
    defaultDepartment: "marketing",
    approvalRequired: true,
    lowStockThreshold: 10,
    reorderPoint: 20,
  });

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setSettings({
      ...settings,
      [field]: value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Settings updated:", settings);
    alert("Settings saved successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground">
          Configure system-wide settings for inventory management
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Low Stock Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive alerts when items are below minimum stock</p>
              </div>
              <Switch
                checked={settings.lowStockNotification}
                onCheckedChange={(checked) => handleInputChange('lowStockNotification', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Reorder Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive alerts when items need to be reordered</p>
              </div>
              <Switch
                checked={settings.reorderNotification}
                onCheckedChange={(checked) => handleInputChange('reorderNotification', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Send email notifications for alerts</p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleInputChange('emailNotifications', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Inventory Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Inventory Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  value={settings.lowStockThreshold}
                  onChange={(e) => handleInputChange('lowStockThreshold', parseInt(e.target.value))}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Items with stock below this value will be marked as low stock
                </p>
              </div>

              <div>
                <Label htmlFor="reorderPoint">Reorder Point</Label>
                <Input
                  id="reorderPoint"
                  type="number"
                  value={settings.reorderPoint}
                  onChange={(e) => handleInputChange('reorderPoint', parseInt(e.target.value))}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Items with stock below this value will trigger reorder alerts
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-approval for Low Value Requests</Label>
                <p className="text-sm text-muted-foreground">Requests under a certain value are automatically approved</p>
              </div>
              <Switch
                checked={settings.approvalRequired}
                onCheckedChange={(checked) => handleInputChange('approvalRequired', checked)}
              />
            </div>

            {settings.approvalRequired && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="autoApproveThreshold">Auto Approve Threshold ($)</Label>
                  <Input
                    id="autoApproveThreshold"
                    type="number"
                    value={settings.autoApproveThreshold}
                    onChange={(e) => handleInputChange('autoApproveThreshold', parseFloat(e.target.value))}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Requests below this amount will be auto-approved
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Department Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Department Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="defaultDepartment">Default Department</Label>
              <Select 
                value={settings.defaultDepartment} 
                onValueChange={(value) => handleInputChange('defaultDepartment', value)}
              >
                <SelectTrigger id="defaultDepartment">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-1">
                Default department for new requests
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit">Save Settings</Button>
        </div>
      </form>
    </div>
  );
}