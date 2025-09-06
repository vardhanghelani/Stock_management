import { useMemo, useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDownRight,
  Package,
  AlertTriangle,
  DollarSign,
  RefreshCw,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { useApi } from "@/context/api";
import { DashboardStats, Product } from "@shared/api";

export default function Dashboard() {
  const { dashboardApi } = useApi();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const salesData = useMemo(() => {
    if (!stats?.salesTrend) return [];
    
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return stats.salesTrend.map((item, index) => ({
      day: days[index] || `Day ${index + 1}`,
      sales: item.totalSales
    }));
  }, [stats?.salesTrend]);

  const totalStockValue = useMemo(() => stats?.totalStockValue || 0, [stats]);
  const lowStockCount = useMemo(() => stats?.lowStockCount || 0, [stats]);
  const todaysSales = useMemo(() => stats?.todaysSales || 0, [stats]);
  const profitToday = useMemo(() => stats?.profitToday || 0, [stats]);
  const lowStock = useMemo(() => stats?.lowStockProducts || [], [stats]);
  
  // Check if we have any data at all
  const hasData = totalStockValue > 0 || todaysSales > 0 || lowStockCount > 0;

  // Show welcome screen if no data
  if (!hasData && !loading) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-green-800 mb-2">
                🛒 GroceryStore Dashboard
              </h1>
              <p className="text-green-600 text-lg">
                Welcome to your grocery store management system
              </p>
            </div>
            <Button 
              onClick={loadDashboardData} 
              className="grocery-button"
              size="lg"
            >
              <RefreshCw className="h-5 w-5 mr-2" />
              Refresh Data
            </Button>
          </div>

          {/* Welcome Card */}
          <div className="grocery-card">
            <div className="p-8 text-center">
              <div className="mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Package className="h-10 w-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-green-800 mb-2">Welcome to Your Store!</h2>
                <p className="text-green-600 text-lg">Get started by adding your first products and making sales</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="w-12 h-12 bg-green-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <Package className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-green-800 mb-2">Add Products</h3>
                  <p className="text-sm text-green-600 mb-3">Start by adding your inventory items</p>
                  <Button asChild className="grocery-button-secondary w-full">
                    <Link to="/products">Add Products</Link>
                  </Button>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="w-12 h-12 bg-green-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <ArrowUpRight className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-green-800 mb-2">Make Sales</h3>
                  <p className="text-sm text-green-600 mb-3">Create invoices and track sales</p>
                  <Button asChild className="grocery-button w-full">
                    <Link to="/sales">Create Invoice</Link>
                  </Button>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="w-12 h-12 bg-green-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-green-800 mb-2">Manage Inventory</h3>
                  <p className="text-sm text-green-600 mb-3">Set up categories and suppliers</p>
                  <Button asChild className="grocery-button-secondary w-full">
                    <Link to="/categories">Setup Store</Link>
                  </Button>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-green-600 mb-4">Once you add products and make sales, your dashboard will show real-time data!</p>
                <div className="flex justify-center space-x-4">
                  <Button asChild className="grocery-button-secondary">
                    <Link to="/products">📦 Products</Link>
                  </Button>
                  <Button asChild className="grocery-button-secondary">
                    <Link to="/categories">📂 Categories</Link>
                  </Button>
                  <Button asChild className="grocery-button-secondary">
                    <Link to="/suppliers">🏢 Suppliers</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
              <p className="text-green-800 text-lg font-medium">Loading dashboard...</p>
              <p className="text-green-600">Fetching your store data</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="p-4 bg-red-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
              <p className="text-red-800 text-lg font-medium mb-2">Error loading dashboard</p>
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={loadDashboardData} className="grocery-button">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-green-800 mb-2">
              🛒 GroceryStore Dashboard
            </h1>
            <p className="text-green-600 text-lg">
              Real-time insights for your grocery business
            </p>
          </div>
          <Button 
            onClick={loadDashboardData} 
            className="grocery-button"
            size="lg"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            Refresh Data
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="metric-label">Total Stock Value</p>
                <p className="metric-value">${totalStockValue.toLocaleString()}</p>
                <p className="trend-positive text-sm mt-1">
                  ▲ 3.4% from last month
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="metric-label">Low Stock Items</p>
                <p className="metric-value">{lowStockCount}</p>
                <p className="trend-negative text-sm mt-1">
                  ▼ {lowStockCount > 0 ? 'Needs attention' : 'All good'}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="metric-label">Today's Sales</p>
                <p className="metric-value">${todaysSales.toLocaleString()}</p>
                <p className="trend-positive text-sm mt-1">
                  ▲ 12.1% from yesterday
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <ArrowUpRight className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="metric-label">Today's Profit</p>
                <p className="metric-value">${profitToday.toLocaleString()}</p>
                <p className="trend-positive text-sm mt-1">
                  ▲ 5.2% from yesterday
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Package className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Sales Chart */}
          <div className="xl:col-span-2 grocery-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-green-800">Sales Trend (Last 7 Days)</h3>
                  <p className="text-green-600">Monitor your recent revenue performance</p>
                </div>
                <Button asChild className="grocery-button-secondary">
                  <Link to="/reports">View Reports</Link>
                </Button>
              </div>
              <div className="h-64">
                {salesData.length > 0 ? (
                  <ChartContainer
                    config={{
                      sales: {
                        label: "Sales",
                        theme: {
                          light: "#16a34a",
                          dark: "#16a34a",
                        },
                      },
                    }}
                    className="w-full h-full"
                  >
                    <AreaChart data={salesData}>
                      <defs>
                        <linearGradient id="fillSales" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor="#16a34a"
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="95%"
                            stopColor="#16a34a"
                            stopOpacity={0.05}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                      />
                      <Area
                        dataKey="sales"
                        type="natural"
                        stroke="#16a34a"
                        fillOpacity={1}
                        fill="url(#fillSales)"
                      />
                    </AreaChart>
                  </ChartContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-green-600">
                    <div className="text-center">
                      <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No sales data available</p>
                      <p className="text-sm">Start making sales to see trends</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Low Stock Alert */}
          <div className="grocery-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-green-800">Low Stock Alert</h3>
                  <p className="text-green-600">Items below minimum threshold</p>
                </div>
                <Button asChild className="grocery-button-secondary">
                  <Link to="/products">Manage</Link>
                </Button>
              </div>
              <div className="space-y-3">
                {lowStock.length > 0 ? (
                  lowStock.map((item) => (
                    <div key={item._id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div>
                        <p className="font-medium text-green-800">{item.name}</p>
                        <p className="text-sm text-green-600">{item.sku}</p>
                      </div>
                      <div className="text-right">
                        <span className="status-warning px-2 py-1 rounded-full text-xs font-medium">
                          {item.stock} / {item.minStock}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-green-600">
                    <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="font-medium">All items in stock!</p>
                    <p className="text-sm">No low stock alerts</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grocery-card">
          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-green-800">Quick Actions</h3>
              <p className="text-green-600">Perform frequent tasks faster</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button asChild className="grocery-button h-12">
                <Link to="/sales">🛒 Create Invoice</Link>
              </Button>
              <Button asChild className="grocery-button-secondary h-12">
                <Link to="/purchases">📦 Receive Goods</Link>
              </Button>
              <Button asChild className="grocery-button-secondary h-12">
                <Link to="/products">➕ Add Product</Link>
              </Button>
              <Button asChild className="grocery-button-secondary h-12">
                <Link to="/reports">📊 Export Reports</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

