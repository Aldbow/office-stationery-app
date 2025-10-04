import { cn } from "@/lib/utils";
import { AlertTriangle, Package, PackageCheck, PackageX } from "lucide-react";

interface StockLevelIndicatorProps {
  current: number;
  min?: number;
  max?: number;
  status?: 'low' | 'out' | 'normal' | 'critical';
  showIcon?: boolean;
  className?: string;
}

export function StockLevelIndicator({
  current,
  min = 0,
  max = 100,
  status,
  showIcon = true,
  className
}: StockLevelIndicatorProps) {
  // Determine status if not provided
  const stockStatus = status || (() => {
    if (current <= 0) return 'out';
    if (current <= min) return 'low';
    if (current <= min * 2) return 'critical';
    return 'normal';
  })();

  // Calculate percentage
  const percentage = max > 0 ? Math.min(100, (current / max) * 100) : 0;

  // Determine color based on status
  const statusColors = {
    out: 'bg-red-500',
    low: 'bg-orange-500',
    critical: 'bg-amber-500',
    normal: 'bg-green-500'
  };

  // Determine icon based on status
  const statusIcons = {
    out: PackageX,
    low: AlertTriangle,
    critical: AlertTriangle,
    normal: PackageCheck
  };

  const IconComponent = showIcon ? statusIcons[stockStatus] : null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center">
        {showIcon && IconComponent && (
          <IconComponent className={cn(
            "w-4 h-4 mr-1",
            {
              'text-red-500': stockStatus === 'out',
              'text-orange-500': stockStatus === 'low',
              'text-amber-500': stockStatus === 'critical',
              'text-green-500': stockStatus === 'normal',
            }
          )} />
        )}
        <span className={cn(
          "text-sm font-medium",
          {
            'text-red-600': stockStatus === 'out',
            'text-orange-600': stockStatus === 'low',
            'text-amber-600': stockStatus === 'critical',
            'text-green-600': stockStatus === 'normal',
          }
        )}>
          {current} {current === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-300",
            statusColors[stockStatus]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}