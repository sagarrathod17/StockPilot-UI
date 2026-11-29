import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { productsApi, purchaseOrdersApi, suppliersApi, warehousesApi } from "@/services/apiServices";
import type { PaginationMeta, Product, PurchaseOrder, Supplier, Warehouse } from "@/types/api.types";
import { formatCurrency, formatDate } from "@/lib/utils";

export function PurchaseOrdersPage() {
  const [items, setItems] = useState<PurchaseOrder[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supplierId, setSupplierId] = useState(0);
  const [warehouseId, setWarehouseId] = useState(0);
  const [productId, setProductId] = useState(0);
  const [qty, setQty] = useState(10);
  const [unitCost, setUnitCost] = useState(50);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await purchaseOrdersApi.getAll({ page, pageSize: 15 });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    Promise.all([suppliersApi.getAll({ pageSize: 100 }), warehousesApi.getAll({ pageSize: 100 }), productsApi.getAll({ pageSize: 100 })])
      .then(([s, w, p]) => {
        setSuppliers(s.data);
        setWarehouses(w.data);
        setProducts(p.data);
        if (s.data[0]) setSupplierId(s.data[0].id);
        if (w.data[0]) setWarehouseId(w.data[0].id);
        if (p.data[0]) {
          setProductId(p.data[0].id);
          setUnitCost(p.data[0].purchasePrice);
        }
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await purchaseOrdersApi.create({
      supplierId,
      warehouseId,
      items: [{ productId, orderedQuantity: qty, unitCost }],
    });
    setOpen(false);
    await load();
  };

  const handleAction = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Action failed.");
    }
  };

  const columns: Column<PurchaseOrder>[] = [
    { key: "po", header: "PO #", render: (p) => <span className="font-mono text-xs font-semibold">{p.poNumber}</span> },
    { key: "supplier", header: "Supplier", render: (p) => p.supplierName },
    { key: "warehouse", header: "Warehouse", render: (p) => p.warehouseName },
    { key: "date", header: "Order Date", render: (p) => formatDate(p.orderDate) },
    { key: "total", header: "Total", render: (p) => formatCurrency(p.totalAmount) },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.statusName} /> },
    {
      key: "actions",
      header: "Workflow",
      render: (p) => (
        <div className="flex gap-1.5">
          {p.statusName === "Draft" && (
            <button type="button" onClick={() => handleAction(() => purchaseOrdersApi.submit(p.id))} className="rounded bg-sky-600 px-2 py-1 text-xs text-white hover:bg-sky-700">
              Submit
            </button>
          )}
          {(p.statusName === "Draft" || p.statusName === "Submitted") && (
            <button type="button" onClick={() => handleAction(() => purchaseOrdersApi.approve(p.id))} className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700">
              Approve
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        description="Create and approve vendor purchase orders (stock updates only upon confirmed Goods Receipt)"
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> New Purchase Order
          </button>
        }
      />
      <DataTable columns={columns} data={items} keyExtractor={(p) => p.id} loading={loading} pagination={pagination} onPageChange={setPage} />

      <ModalDialog open={open} onClose={() => setOpen(false)} title="New Purchase Order">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Supplier *</label>
              <select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Warehouse *</label>
              <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Product *</label>
            <select value={productId} onChange={(e) => setProductId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Ordered Qty *</label>
              <input type="number" min="1" required value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Unit Cost *</label>
              <input type="number" min="0" step="0.01" required value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create PO</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
