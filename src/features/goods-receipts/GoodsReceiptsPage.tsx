import { useEffect, useState, useCallback } from "react";
import { Plus, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { goodsReceiptsApi, purchaseOrdersApi } from "@/services/apiServices";
import type { GoodsReceipt, PaginationMeta, PurchaseOrder } from "@/types/api.types";
import { formatDate } from "@/lib/utils";

export function GoodsReceiptsPage() {
  const [items, setItems] = useState<GoodsReceipt[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [approvedPOs, setApprovedPOs] = useState<PurchaseOrder[]>([]);
  const [selectedPoId, setSelectedPoId] = useState(0);
  const [receiveQtys, setReceiveQtys] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await goodsReceiptsApi.getAll({ page, pageSize: 15 });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const openModal = async () => {
    setError(null);
    const poRes = await purchaseOrdersApi.getAll({ pageSize: 100 });
    const eligible = poRes.data.filter((p) => p.statusName === "Approved" || p.statusName === "PartiallyReceived");
    setApprovedPOs(eligible);
    if (eligible[0]) {
      setSelectedPoId(eligible[0].id);
      const map: Record<number, number> = {};
      eligible[0].items.forEach((i) => { map[i.id] = i.pendingQuantity; });
      setReceiveQtys(map);
    }
    setOpen(true);
  };

  const selectedPO = approvedPOs.find((p) => p.id === selectedPoId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPO) return;
    setError(null);
    try {
      const itemsToReceive = selectedPO.items
        .filter((i) => (receiveQtys[i.id] ?? 0) > 0)
        .map((i) => ({ purchaseOrderItemId: i.id, receivedQuantity: receiveQtys[i.id] }));

      await goodsReceiptsApi.create({ purchaseOrderId: selectedPO.id, items: itemsToReceive });
      setOpen(false);
      await load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to create receipt.");
    }
  };

  const handleConfirm = async (id: number) => {
    try {
      await goodsReceiptsApi.confirm(id);
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to confirm.");
    }
  };

  const columns: Column<GoodsReceipt>[] = [
    { key: "num", header: "Receipt #", render: (g) => <span className="font-mono text-xs font-semibold">{g.receiptNumber}</span> },
    { key: "po", header: "PO #", render: (g) => g.poNumber },
    { key: "wh", header: "Warehouse", render: (g) => g.warehouseName },
    { key: "date", header: "Receipt Date", render: (g) => formatDate(g.receiptDate) },
    { key: "status", header: "Status", render: (g) => <StatusBadge status={g.statusName} /> },
    {
      key: "actions",
      header: "Actions",
      render: (g) =>
        !g.isProcessed ? (
          <button type="button" onClick={() => handleConfirm(g.id)} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirm & Add Stock
          </button>
        ) : (
          <span className="text-xs font-medium text-emerald-600">Processed</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Goods Receipts"
        description="Receive approved Purchase Orders into warehouse inventory (updates Weighted Average Cost)"
        actions={
          <button type="button" onClick={openModal} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Receive Goods
          </button>
        }
      />
      <DataTable columns={columns} data={items} keyExtractor={(g) => g.id} loading={loading} pagination={pagination} onPageChange={setPage} />

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Receive Purchase Order">
        {error && <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-sm text-rose-700">{error}</div>}
        {approvedPOs.length === 0 ? (
          <p className="text-sm text-slate-600">No Approved or Partially Received Purchase Orders available.</p>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Purchase Order *</label>
              <select
                value={selectedPoId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setSelectedPoId(id);
                  const po = approvedPOs.find((p) => p.id === id);
                  const map: Record<number, number> = {};
                  po?.items.forEach((i) => { map[i.id] = i.pendingQuantity; });
                  setReceiveQtys(map);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {approvedPOs.map((p) => <option key={p.id} value={p.id}>{p.poNumber} — {p.supplierName}</option>)}
              </select>
            </div>
            {selectedPO?.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.productName}</p>
                  <p className="text-xs text-slate-500">Pending: {item.pendingQuantity} / Ordered: {item.orderedQuantity}</p>
                </div>
                <input
                  type="number"
                  min="0"
                  max={item.pendingQuantity}
                  value={receiveQtys[item.id] ?? 0}
                  onChange={(e) => setReceiveQtys({ ...receiveQtys, [item.id]: Number(e.target.value) })}
                  className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create Receipt</button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
