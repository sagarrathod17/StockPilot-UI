import { useEffect, useState, useCallback } from "react";
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { inventoryApi, productsApi, warehousesApi } from "@/services/apiServices";
import type { InventoryBalance, InventoryTransaction, PaginationMeta, Product, Warehouse } from "@/types/api.types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export function InventoryPage() {
  const [tab, setTab] = useState<"balances" | "transactions">("balances");
  const [balances, setBalances] = useState<InventoryBalance[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [modalMode, setModalMode] = useState<"in" | "out" | "adjust" | null>(null);
  const [productId, setProductId] = useState(0);
  const [warehouseId, setWarehouseId] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState(0);
  const [adjustmentType, setAdjustmentType] = useState(1);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "balances") {
        const res = await inventoryApi.getBalances({ page, pageSize: 15, search: search || undefined });
        setBalances(res.data);
        setPagination(res.pagination);
      } else {
        const res = await inventoryApi.getTransactions({ page, pageSize: 15, search: search || undefined });
        setTransactions(res.data);
        setPagination(res.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, [tab, page, search]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    Promise.all([productsApi.getAll({ pageSize: 100 }), warehousesApi.getAll({ pageSize: 100 })]).then(([p, w]) => {
      setProducts(p.data);
      setWarehouses(w.data);
      if (p.data[0]) setProductId(p.data[0].id);
      if (w.data[0]) setWarehouseId(w.data[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalMode === "in") {
        await inventoryApi.stockIn({ productId, warehouseId, quantity, unitCost: unitCost || undefined, notes });
      } else if (modalMode === "out") {
        await inventoryApi.stockOut({ productId, warehouseId, quantity, notes });
      } else if (modalMode === "adjust") {
        await inventoryApi.adjust({ productId, warehouseId, adjustmentType, quantity, notes });
      }
      setModalMode(null);
      setNotes("");
      await loadData();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Operation failed.");
    }
  };

  const balanceColumns: Column<InventoryBalance>[] = [
    { key: "sku", header: "SKU", render: (b) => <span className="font-mono text-xs font-semibold">{b.sku}</span> },
    { key: "product", header: "Product", render: (b) => <span className="font-medium text-slate-900">{b.productName}</span> },
    { key: "warehouse", header: "Warehouse", render: (b) => b.warehouseName },
    { key: "onHand", header: "On Hand", render: (b) => <span className="font-semibold">{b.quantityOnHand}</span> },
    { key: "avgCost", header: "Avg Cost (WAC)", render: (b) => formatCurrency(b.averageCost) },
    { key: "totalVal", header: "Total Value", render: (b) => formatCurrency(b.totalValue) },
    {
      key: "status",
      header: "Stock Status",
      render: (b) => (
        <StatusBadge status={b.isOutOfStock ? "OutOfStock" : b.isLowStock ? "LowStock" : "Active"} />
      ),
    },
  ];

  const txColumns: Column<InventoryTransaction>[] = [
    { key: "date", header: "Date", render: (t) => formatDateTime(t.transactionDate) },
    { key: "product", header: "Product", render: (t) => `${t.productName} (${t.sku})` },
    { key: "warehouse", header: "Warehouse", render: (t) => t.warehouseName },
    { key: "type", header: "Type", render: (t) => <StatusBadge status={t.transactionTypeName} /> },
    {
      key: "qty",
      header: "Qty",
      render: (t) => (
        <span className={`font-semibold ${t.quantity >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
          {t.quantity >= 0 ? `+${t.quantity}` : t.quantity}
        </span>
      ),
    },
    { key: "balance", header: "Balance After", render: (t) => t.balanceAfter },
    { key: "ref", header: "Reference", render: (t) => t.referenceNumber ?? t.referenceType ?? "—" },
  ];

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Real-time warehouse stock levels and immutable movement ledger"
        actions={
          <>
            <button type="button" onClick={() => { setError(null); setModalMode("in"); }} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
              <ArrowDownToLine className="h-4 w-4" /> Stock In
            </button>
            <button type="button" onClick={() => { setError(null); setModalMode("out"); }} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">
              <ArrowUpFromLine className="h-4 w-4" /> Stock Out
            </button>
            <button type="button" onClick={() => { setError(null); setModalMode("adjust"); }} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <SlidersHorizontal className="h-4 w-4" /> Adjust
            </button>
          </>
        }
      />

      <div className="mb-4 flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => { setTab("balances"); setPage(1); }}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "balances" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          Current Stock
        </button>
        <button
          type="button"
          onClick={() => { setTab("transactions"); setPage(1); }}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "transactions" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          Movement Ledger
        </button>
      </div>

      {tab === "balances" ? (
        <DataTable columns={balanceColumns} data={balances} keyExtractor={(b) => b.id} loading={loading} search={search} onSearchChange={setSearch} pagination={pagination} onPageChange={setPage} />
      ) : (
        <DataTable columns={txColumns} data={transactions} keyExtractor={(t) => t.id} loading={loading} search={search} onSearchChange={setSearch} pagination={pagination} onPageChange={setPage} />
      )}

      <ModalDialog
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === "in" ? "Stock In" : modalMode === "out" ? "Stock Out" : "Stock Adjustment"}
      >
        {error && <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-sm text-rose-700">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Product *</label>
            <select value={productId} onChange={(e) => setProductId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Warehouse *</label>
            <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          {modalMode === "adjust" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Adjustment Type</label>
              <select value={adjustmentType} onChange={(e) => setAdjustmentType(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value={1}>Increase (+)</option>
                <option value={2}>Decrease (-)</option>
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Quantity *</label>
              <input type="number" min="0.01" step="0.01" required value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            {modalMode === "in" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Unit Cost</label>
                <input type="number" min="0" step="0.01" value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Notes</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Submit</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
