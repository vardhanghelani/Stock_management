import { useMemo, useState, useEffect } from "react";
import { useApi } from "@/context/api";
import { Product } from "@shared/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Code39 from "@/components/barcode/Code39";
import { useAuth } from "@/context/auth";
import { can } from "@/lib/permissions";
import { RefreshCw, Package } from "lucide-react";

export default function Products() {
  const { productsApi, categoriesApi, suppliersApi } = useApi();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Product>>({ unit: "pcs", stock: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
        productsApi.getAll(),
        categoriesApi.getAll(),
        suppliersApi.getAll()
      ]);
      
      setProducts(productsRes.products || productsRes);
      setCategories(categoriesRes);
      setSuppliers(suppliersRes.suppliers || suppliersRes);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.sku.toLowerCase().includes(q.toLowerCase()),
      ),
    [products, q],
  );

  const save = async () => {
    try {
      if (form._id) {
        await productsApi.update(form._id, form);
      } else {
        await productsApi.create(form);
      }
      setOpen(false);
      setForm({ unit: "pcs", stock: 0 });
      loadData(); // Reload data
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await productsApi.delete(id);
      loadData(); // Reload data
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const adjustStock = async (id: string, qtyChange: number) => {
    try {
      await productsApi.adjustStock(id, qtyChange, "Manual adjustment");
      loadData(); // Reload data
    } catch (error) {
      console.error('Error adjusting stock:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
              <p className="text-green-800 text-lg font-medium">Loading products...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-3xl font-bold text-green-800">
              📦 Products
            </h1>
            <p className="text-green-600">
              Manage your inventory catalog, pricing, and stock levels
            </p>
          </div>
        <div className="flex gap-2">
          <Input
            placeholder="Search products..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-56"
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setForm({ unit: "pcs", stock: 0 });
                }}
              >
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>
                  {form.id ? "Edit Product" : "New Product"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  placeholder="Name"
                  value={form.name || ""}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <Input
                  placeholder="SKU"
                  value={form.sku || ""}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
                <Select
                  value={form.unit as any}
                  onValueChange={(v) => setForm({ ...form, unit: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pcs">pcs</SelectItem>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="ltr">ltr</SelectItem>
                    <SelectItem value="box">box</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Cost Price"
                  value={form.costPrice ?? 0}
                  onChange={(e) =>
                    setForm({ ...form, costPrice: parseFloat(e.target.value) })
                  }
                  disabled={!can.editProductPrices(user?.role || 'cashier')}
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Sell Price"
                  value={form.sellPrice ?? 0}
                  onChange={(e) =>
                    setForm({ ...form, sellPrice: parseFloat(e.target.value) })
                  }
                  disabled={!can.editProductPrices(user?.role || 'cashier')}
                />
                <Input
                  type="number"
                  placeholder="Min Stock"
                  value={form.minStock ?? 0}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      minStock: parseInt(e.target.value || "0"),
                    })
                  }
                />
                <Select
                  value={form.categoryId ?? "__none"}
                  onValueChange={(v) =>
                    setForm({
                      ...form,
                      categoryId: v === "__none" ? undefined : v,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">None</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={form.supplierId ?? "__none"}
                  onValueChange={(v) =>
                    setForm({
                      ...form,
                      supplierId: v === "__none" ? undefined : v,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">None</SelectItem>
                    {suppliers.map((s) => (
                      <SelectItem key={s._id} value={s._id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={save}>Save</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grocery-card">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-green-800">Product Catalog</h3>
              <p className="text-green-600">Low stock items are highlighted</p>
            </div>
            <Button onClick={loadData} className="grocery-button-secondary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
          
          {products.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Package className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-green-800 mb-2">No products yet</h3>
              <p className="text-green-600 mb-4">Start by adding your first product to the catalog</p>
              <Button 
                onClick={() => setOpen(true)} 
                className="grocery-button"
              >
                Add Your First Product
              </Button>
            </div>
          ) : (
            <Table className="enhanced-table">
            <TableHeader>
              <TableRow>
                <TableHead className="text-high-contrast">SKU</TableHead>
                <TableHead className="text-high-contrast">Name</TableHead>
                <TableHead className="text-high-contrast">Unit</TableHead>
                <TableHead className="text-right text-high-contrast">Cost</TableHead>
                <TableHead className="text-right text-high-contrast">Price</TableHead>
                <TableHead className="text-right text-high-contrast">Stock</TableHead>
                <TableHead className="text-right text-high-contrast">Actions</TableHead>
                <TableHead className="text-right text-high-contrast">Barcode</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((p) => {
                const low =
                  p.minStock !== undefined && p.stock <= (p.minStock || 0);
                return (
                  <TableRow key={p._id} className={low ? "bg-yellow-100" : ""}>
                    <TableCell className="font-semibold text-high-contrast">{p.sku}</TableCell>
                    <TableCell className="font-semibold text-high-contrast">{p.name}</TableCell>
                    <TableCell className="text-medium-contrast">{p.unit}</TableCell>
                    <TableCell className="text-right text-high-contrast">
                      ${p.costPrice?.toFixed(2) || '0.00'}
                    </TableCell>
                    <TableCell className="text-right text-high-contrast">
                      ${p.sellPrice?.toFixed(2) || '0.00'}
                    </TableCell>
                    <TableCell className="text-right">
                      {low ? (
                        <Badge variant="destructive" className="font-semibold">
                          {p.stock} / {p.minStock}
                        </Badge>
                      ) : (
                        <span className="text-high-contrast font-semibold">{p.stock}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setForm(p);
                          setOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteProduct(p._id)}
                      >
                        Delete
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => adjustStock(p._id, 1)}
                      >
                        +1
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => adjustStock(p._id, -1)}
                      >
                        -1
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline">
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Barcode for {p.sku}</DialogTitle>
                          </DialogHeader>
                          <div
                            id={`barcode-${p.id}`}
                            className="flex flex-col items-center"
                          >
                            <Code39
                              value={p.sku || p.id}
                              height={60}
                              scale={2}
                              showText
                            />
                            <div className="mt-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  const el = document.querySelector(
                                    `#barcode-${p.id} svg`,
                                  ) as SVGSVGElement | null;
                                  if (!el) return;
                                  const svg =
                                    new XMLSerializer().serializeToString(el);
                                  const blob = new Blob([svg], {
                                    type: "image/svg+xml;charset=utf-8",
                                  });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement("a");
                                  a.href = url;
                                  a.download = `${p.sku || p.id}.svg`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }}
                              >
                                Download SVG
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
