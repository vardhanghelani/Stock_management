import { useMemo, useState, useEffect } from "react";
import { useApi } from "@/context/api";
import { Product, Sale, Purchase } from "@shared/api";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function toCSV(rows: string[][]) {
  return rows
    .map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export default function Reports() {
  const { productsApi, salesApi, purchasesApi, dashboardApi } = useApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, salesRes, purchasesRes] = await Promise.all([
        productsApi.getAll(),
        salesApi.getAll(),
        purchasesApi.getAll()
      ]);
      
      console.log('Products response:', productsRes);
      console.log('Sales response:', salesRes);
      console.log('Purchases response:', purchasesRes);
      
      setProducts(productsRes.products || productsRes);
      setSales(salesRes.sales || salesRes || []);
      setPurchases(purchasesRes.purchases || purchasesRes || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = useMemo(
    () =>
      sales.filter((s) => (!from || s.date >= from) && (!to || s.date <= to)),
    [sales, from, to],
  );
  const filteredPurchases = useMemo(
    () =>
      purchases.filter(
        (p) => (!from || p.purchaseDate >= from) && (!to || p.purchaseDate <= to),
      ),
    [purchases, from, to],
  );

  const inventoryValue = useMemo(
    () => products.reduce((s, p) => s + p.stock * p.costPrice, 0),
    [products],
  );
  const salesRevenue = useMemo(
    () =>
      filteredSales.reduce(
        (s, sale) => s + (sale.total || 0),
        0,
      ),
    [filteredSales],
  );
  const taxCollected = useMemo(
    () =>
      filteredSales.reduce(
        (s, sale) => s + (sale.taxAmount || 0),
        0,
      ),
    [filteredSales],
  );
  const purchaseCost = useMemo(
    () =>
      filteredPurchases.reduce(
        (s, p) => s + (p.totalAmount || 0),
        0,
      ),
    [filteredPurchases],
  );
  const cogsApprox = useMemo(
    () =>
      filteredSales.reduce(
        (s, sale) =>
          s +
          (sale.items || []).reduce((a, i) => {
            const p = products.find((pr) => pr._id === i.productId);
            return a + (p?.costPrice || 0) * i.quantity;
          }, 0),
        0,
      ),
    [filteredSales, products],
  );
  const profit = useMemo(
    () => salesRevenue - cogsApprox,
    [salesRevenue, cogsApprox],
  );

  const exportCSV = () => {
    const rows: string[][] = [["Metric", "Amount"]];
    rows.push(["Inventory Value", String(inventoryValue.toFixed(2))]);
    rows.push(["Sales Revenue", String(salesRevenue.toFixed(2))]);
    rows.push(["Tax Collected", String(taxCollected.toFixed(2))]);
    rows.push(["Approx. COGS", String(cogsApprox.toFixed(2))]);
    rows.push(["Profit", String(profit.toFixed(2))]);
    const blob = new Blob([toCSV(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-green-800 text-lg font-medium">Loading reports...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-green-800">
              📊 Reports & Analytics
            </h1>
            <p className="text-green-600">Filter by date and export CSV</p>
          </div>
        <div className="flex gap-2 items-center">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="enhanced-input"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="enhanced-input"
          />
          <Button onClick={loadData} className="grocery-button-secondary">Refresh Data</Button>
          <Button onClick={exportCSV} className="grocery-button">Export CSV</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Inventory</CardTitle>
            <CardDescription>Current stock valuation</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            ${inventoryValue.toFixed(2)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sales</CardTitle>
            <CardDescription>Revenue and tax</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div>
                Revenue:{" "}
                <b>
                  ${salesRevenue.toFixed(2)}
                </b>
              </div>
              <div>
                Tax:{" "}
                <b>
                  ${taxCollected.toFixed(2)}
                </b>
              </div>
              <div>
                Approx. COGS:{" "}
                <b>
                  ${cogsApprox.toFixed(2)}
                </b>
              </div>
              <div>
                Profit:{" "}
                <b>
                  ${profit.toFixed(2)}
                </b>
              </div>
              {sales.length === 0 && (
                <div className="text-sm text-green-600 mt-2">
                  No sales data yet. Create some invoices to see reports!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      {filteredSales.length > 0 && (
        <div className="grocery-card">
          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-green-800">Sales Trend</h3>
              <p className="text-green-600">Daily sales performance</p>
            </div>
            <div className="h-64">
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
                <BarChart data={filteredSales.slice(-7).map(sale => ({
                  date: sale.date?.slice(0, 10) || 'N/A',
                  sales: sale.total || 0
                }))}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <Bar dataKey="sales" fill="#16a34a" radius={4} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-high-contrast">Date</TableHead>
                <TableHead className="text-right text-high-contrast">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-green-600 py-8">
                    No sales data available. Create some invoices to see sales history!
                  </TableCell>
                </TableRow>
              ) : (
                filteredSales.map((s) => (
                  <TableRow key={s._id}>
                    <TableCell className="text-high-contrast">{s.date?.slice(0, 10) || 'N/A'}</TableCell>
                    <TableCell className="text-right text-high-contrast">
                      ${(s.total || 0).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
