import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { productsApi, transfersApi, warehousesApi } from "@/services/apiServices";
import type { PaginationMeta, Product, StockTransfer, Warehouse } from "@/types/api.types";
import { formatDate } from "@/lib/utils";

export function TransfersPage() {
  const [items, setItems] = useState<StockTransfer[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sourceWarehouseId, setSourceWarehouseId] = useState(0);
  const [destinationWarehouseId, setDestinationWarehouseId] = useState(0);
  const [productId, setProductId] = useState(0);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transfersApi.getAll({ page, pageSize: 15 });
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
      if (w.data[0]) setSourceWarehouseId(w.data[0].id);
      if (w.data[1]) setDestinationWarehouseId(w.data[1].id);
      if (p.data[0]) setProductId(p.data[0].id);
    });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await transfersApi.create({
        sourceWarehouseId,
        destinationWarehouseId,
        items: [{ productId, requestedQuantity: qty }],
      });
      setOpen(false);
      await load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to create transfer.");
    }
  };

  const handleAction = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Action failed.");
    }
  };

  const columns: Column<StockTransfer>[] = [
    { key: "num", header: "Transfer #", render: (t) => <span className="font-mono text-xs font-semibold">{t.transferNumber}</span> },
    { key: "src", header: "Source", render: (t) => t.sourceWarehouseName },
    { key: "dst", header: "Destination", render: (t) => t.destinationWarehouseName },
    { key: "date", header: "Date", render: (t) => formatDate(t.transferDate) },
    { key: "status", header: "Status", render: (t) => <StatusBadge status={t.statusName} /> },
    {
      key: "actions",
      header: "Workflow",
      render: (t) => (
        <div className="flex flex-wrap gap-1.5">
          {t.statusName === "Pending" && (
            <button type="button" onClick={() => handleAction(() => transfersApi.approve(t.id))} className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700">
              Approve
            </button>
          )}
          {(t.statusName === "Pending" || t.statusName === "Approved") && (
            <button type="button" onClick={() => handleAction(() => transfersApi.dispatch(t.id))} className="rounded bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-700">
              Dispatch
            </button>
          )}
          {(t.statusName === "Dispatched" || t.statusName === "PartiallyReceived") && (
            <button
              type="button"
              onClick={() =>
                handleAction(() =>
                  transfersApi.receive(t.id, {
                    items: t.items.map((i) => ({
                      stockTransferItemId: i.id,
                      receivedQuantity: i.dispatchedQuantity - i.receivedQuantity,
                      rejectedQuantity: 0,
                    })),
                  })
                )
              }
              className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-700"
            >
              Confirm Receipt
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Stock Transfers"
        description="Transfer stock between warehouses with dispatch and receipt tracking"
        actions={
          <button type="button" onClick={() => { setError(null); setOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> New Transfer
          </button>
        }
      />
      <DataTable columns={columns} data={items} keyExtractor={(t) => t.id} loading={loading} pagination={pagination} onPageChange={setPage} />

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Stock Transfer">
        {error && <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-sm text-rose-700">{error}</div>}
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Source Warehouse *</label>
              <select value={sourceWarehouseId} onChange={(e) => setSourceWarehouseId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Destination Warehouse *</label>
              <select value={destinationWarehouseId} onChange={(e) => setDestinationWarehouseId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Product *</label>
              <select value={productId} onChange={(e) => setProductId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Quantity *</label>
              <input type="number" min="1" step="1" required value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create Transfer</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
