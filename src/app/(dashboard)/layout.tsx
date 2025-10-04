import { redirect } from "next/navigation";
import { UserButton, currentUser, auth } from "@clerk/nextjs";
import { 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Users,
  Settings,
  Menu,
  X 
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarNav } from "@/components/ui/sidebar-nav";
import { useAppUser } from "@/lib/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const user = await currentUser();
  
  if (!user) {
    redirect("/sign-in");
  }

  const navigationItems = [
    { title: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { title: "Products", href: "/dashboard/products", icon: Package },
    { title: "Requests", href: "/dashboard/requests", icon: ShoppingCart },
    { title: "Inventory", href: "/dashboard/inventory", icon: Package },
    { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { title: "Users", href: "/dashboard/users", icon: Users },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Hidden on mobile by default, shown when menu is open */}
      <div className="hidden md:flex md:w-64 lg:w-72 flex-col border-r bg-white">
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold text-gray-800">Office Stationery</h1>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav items={navigationItems} />
        </div>
        <div className="p-4 border-t">
          <div className="flex items-center space-x-3">
            <UserButton afterSignOutUrl="/" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sidebar - Overlay */}
      <div className="md:hidden fixed inset-0 z-50 bg-black bg-opacity-50 hidden" id="mobile-sidebar-overlay"></div>
      <div className="md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform -translate-x-full transition-transform duration-300 ease-in-out hidden" id="mobile-sidebar">
        <div className="p-4 border-b flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-800">Office Stationery</h1>
          <Button variant="ghost" size="icon" id="close-mobile-menu">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav items={navigationItems} />
        </div>
        <div className="p-4 border-t">
          <div className="flex items-center space-x-3">
            <UserButton afterSignOutUrl="/" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navigation */}
        <header className="bg-white border-b">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden mr-2"
                id="open-mobile-menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
            </div>
            <div className="flex items-center space-x-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.getElementById('open-mobile-menu').addEventListener('click', function() {
              document.getElementById('mobile-sidebar').classList.remove('-translate-x-full');
              document.getElementById('mobile-sidebar-overlay').classList.remove('hidden');
            });
            
            document.getElementById('close-mobile-menu').addEventListener('click', function() {
              document.getElementById('mobile-sidebar').classList.add('-translate-x-full');
              document.getElementById('mobile-sidebar-overlay').classList.add('hidden');
            });
            
            document.getElementById('mobile-sidebar-overlay').addEventListener('click', function() {
              document.getElementById('mobile-sidebar').classList.add('-translate-x-full');
              this.classList.add('hidden');
            });
          `,
        }}
      />
    </div>
  );
}