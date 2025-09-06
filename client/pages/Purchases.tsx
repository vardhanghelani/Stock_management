import { useMemo, useState, useEffect } from "react";
import { useApi } from "@/context/api";
import { Product, Supplier } from "@shared/api";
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

interface PurchaseItem {
  productId: string;
  qty: number;
  cost: number;
  batch: string;
  expiry: string;
}

export default function Purchases() {
  const { productsApi, suppliersApi, purchasesApi } = useApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [supplierId, setSupplierId] = useState<string | undefined>();
  const [items, setItems] = useState<PurchaseItem[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, suppliersRes] = await Promise.all([
        productsApi.getAll(),
        suppliersApi.getAll()
      ]);
      
      setProducts(productsRes.products || productsRes);
      setSuppliers(suppliersRes.suppliers || suppliersRes);
      
      // Set default supplier if available
      if (suppliersRes.suppliers?.length > 0 || suppliersRes.length > 0) {
        const supplierList = suppliersRes.suppliers || suppliersRes;
        setSupplierId(supplierList[0]._id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRow = () =>
    setItems([
      ...items,
      {
        productId: products[0]?._id || "",
        qty: 1,
        cost: products[0]?.costPrice || 0,
        batch: "",
        expiry: "",
      },
    ]);
  const update = (i: number, patch: Partial<PurchaseItem>) =>
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const total = useMemo(
    () => items.reduce((s, i) => s + i.qty * i.cost, 0),
    [items],
  );

  const save = async () => {
    if (!items.length || !supplierId) return;
    
    try {
      const purchaseData = {
        supplierId,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.qty,
          costPrice: item.cost,
          batch: item.batch,
          expiryDate: item.expiry
        })),
        totalAmount: total,
        purchaseDate: new Date().toISOString()
      };
      
      await purchasesApi.create(purchaseData);
      setItems([]);
      // Reload data to update stock levels
      loadData();
    } catch (error) {
      console.error('Error saving purchase:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-green-800 text-lg font-medium">Loading purchases...</p>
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
              📦 Purchases
            </h1>
            <p className="text-green-600">
              Create purchase orders and receive stock
            </p>
          </div>
        <div className="flex gap-2 items-center">
          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Supplier" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((s) => (
                <SelectItem key={s._id} value={s._id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={addRow} className="grocery-button-secondary">Add Item</Button>
          <Button onClick={save} className="grocery-button">Save & Receive</Button>
        </div>
      </div>

      <div className="grocery-card">
        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-green-800">Items</h3>
            <p className="text-green-600">Receiving increases on-hand stock</p>
          </div>
          <Table className="enhanced-table">
            <TableHeader>
              <TableRow>
                <TableHead className="text-high-contrast">Product</TableHead>
                <TableHead className="text-right text-high-contrast">Qty</TableHead>
                <TableHead className="text-right text-high-contrast">Cost</TableHead>
                <TableHead className="text-high-contrast">Batch</TableHead>
                <TableHead className="text-high-contrast">Expiry</TableHead>
                <TableHead className="text-right text-high-contrast">Line Total</TableHead>
                <TableHead className="text-high-contrast"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((it, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <Select
                      value={it.productId}
                      onValueChange={(v) =>
                        update(idx, {
                          productId: v,
                          cost:
                            products.find((p) => p._id === v)?.costPrice || 0,
                        })
                      }
                    >
                      <SelectTrigger className="w-56">
                        <SelectValue placeholder="Product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p._id} value={p._id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Input
                      type="number"
                      className="text-right"
                      value={it.qty}
                      onChange={(e) =>
                        update(idx, { qty: parseInt(e.target.value || "0") })
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Input
                      type="number"
                      step="0.01"
                      className="text-right"
                      value={it.cost}
                      onChange={(e) =>
                        update(idx, { cost: parseFloat(e.target.value || "0") })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={it.batch || ""}
                      onChange={(e) => update(idx, { batch: e.target.value })}
                      placeholder="Batch #"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="date"
                      value={it.expiry || ""}
                      onChange={(e) => update(idx, { expiry: e.target.value })}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {(it.qty * it.cost).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        setItems(items.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} className="text-right font-medium">
                  Total
                </TableCell>
                <TableCell className="text-right font-bold">
                  {total.toFixed(2)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
      </div>
    </div>
  );
}
