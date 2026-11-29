import { useEffect, useState, useCallback } from "react";
import { Plus, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { productsApi, salesApi, warehousesApi } from "@/services/apiServices";
import type { PaginationMeta, Product, SalesOrder, Warehouse } from "@/types/api.types";
import { formatCurrency, formatDate } from "@/lib/utils";

export function SalesPage() {
  const [items, setItems] = useState<SalesOrder[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouseId, setWarehouseId] = useState(0);
  const [productId, setProductId] = useState(0);
  const [qty, setQty] = useState(1);
  const [unitPrice, setUnitPrice] = useState(100);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salesApi.getAll({ page, pageSize: 15 });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    Promise.all([warehousesApi.getAll({ pageSize: 100 }), productsApi.getAll({ pageSize: 100 })]).then(([w, p]) => {
      setWarehouses(w.data);
      setProducts(p.data);
      if (w.data[0]) setWarehouseId(w.data[0].id);
      if (p.data[0]) {
        setProductId(p.data[0].id);
        setUnitPrice(p.data[0].sellingPrice);
      }
    });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await salesApi.create({ warehouseId, items: [{ productId, quantity: qty, unitPrice }] });
    setOpen(false);
    await load();
  };

  const handleConfirm = async (id: number) => {
    try {
      await salesApi.confirm(id);
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Insufficient stock or error.");
    }
  };

  const columns: Column<SalesOrder>[] = [
    { key: "so", header: "SO #", render: (s) => <span className="font-mono text-xs font-semibold">{s.soNumber}</span> },
    { key: "customer", header: "Customer", render: (s) => s.customerName ?? "Walk-in" },
    { key: "wh", header: "Warehouse", render: (s) => s.warehouseName },
    { key: "date", header: "Order Date", render: (s) => formatDate(s.orderDate) },
    { key: "total", header: "Total", render: (s) => formatCurrency(s.totalAmount) },
    { key: "status", header: "Status", render: (s) => <StatusBadge status={s.statusName} /> },
    {
      key: "actions",
      header: "Actions",
      render: (s) =>
        s.statusName === "Draft" ? (
          <button type="button" onClick={() => handleConfirm(s.id)} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirm & Deduct Stock
          </button>
        ) : null,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Sales Orders"
        description="Create sales orders and deduct validated warehouse inventory"
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> New Sales Order
          </button>
        }
      />
      <DataTable columns={columns} data={items} keyExtractor={(s) => s.id} loading={loading} pagination={pagination} onPageChange={setPage} />

      <ModalDialog open={open} onClose={() => setOpen(false)} title="New Sales Order">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Warehouse *</label>
            <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Product *</label>
            <select value={productId} onChange={(e) => setProductId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Quantity *</label>
              <input type="number" min="1" required value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Unit Price *</label>
              <input type="number" min="0" step="0.01" required value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create Order</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
