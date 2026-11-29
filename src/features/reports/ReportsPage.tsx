import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { reportsApi, warehousesApi } from "@/services/apiServices";
import type { Warehouse } from "@/types/api.types";
import { formatCurrency, formatDate } from "@/lib/utils";

type ReportTab = "valuation" | "purchases" | "sales";

export function ReportsPage() {
  const [tab, setTab] = useState<ReportTab>("valuation");
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseId, setWarehouseId] = useState<number | undefined>();
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    warehousesApi.getAll({ pageSize: 100 }).then((r) => setWarehouses(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = warehouseId ? { warehouseId } : undefined;
    const req =
      tab === "valuation"
        ? reportsApi.inventoryValuation(params)
        : tab === "purchases"
          ? reportsApi.purchases(params)
          : reportsApi.sales(params);

    req.then((res) => setRows(res.data as Record<string, unknown>[])).finally(() => setLoading(false));
  }, [tab, warehouseId]);

  const exportCsv = () => {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stockpilot-${tab}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Reports"
        description="Inventory valuation, purchases, and sales analytics"
        actions={
          <button
            type="button"
            onClick={exportCsv}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          {(["valuation", "purchases", "sales"] as ReportTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium capitalize ${
                tab === t ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t === "valuation" ? "Inventory Valuation" : t}
            </button>
          ))}
        </div>

        <select
          value={warehouseId ?? ""}
          onChange={(e) => setWarehouseId(e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="">All Warehouses</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            {tab === "valuation" ? (
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Qty On Hand</th>
                <th className="px-4 py-3">Avg Cost</th>
                <th className="px-4 py-3">Total Value</th>
              </tr>
            ) : tab === "purchases" ? (
              <tr>
                <th className="px-4 py-3">PO #</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            ) : (
              <tr>
                <th className="px-4 py-3">SO #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Warehouse</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            )}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No data for selected filters.</td></tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={idx}>
                  {tab === "valuation" ? (
                    <>
                      <td className="px-4 py-2.5 font-mono text-xs">{String(r.sku)}</td>
                      <td className="px-4 py-2.5 font-medium">{String(r.productName)}</td>
                      <td className="px-4 py-2.5">{String(r.categoryName)}</td>
                      <td className="px-4 py-2.5">{String(r.warehouseName)}</td>
                      <td className="px-4 py-2.5">{String(r.quantityOnHand)}</td>
                      <td className="px-4 py-2.5">{formatCurrency(Number(r.averageCost))}</td>
                      <td className="px-4 py-2.5 font-semibold">{formatCurrency(Number(r.totalValue))}</td>
                    </>
                  ) : tab === "purchases" ? (
                    <>
                      <td className="px-4 py-2.5 font-mono text-xs">{String(r.poNumber)}</td>
                      <td className="px-4 py-2.5">{String(r.supplierName)}</td>
                      <td className="px-4 py-2.5">{String(r.warehouseName)}</td>
                      <td className="px-4 py-2.5">{formatDate(String(r.orderDate))}</td>
                      <td className="px-4 py-2.5">{String(r.status)}</td>
                      <td className="px-4 py-2.5 font-semibold">{formatCurrency(Number(r.totalAmount))}</td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-2.5 font-mono text-xs">{String(r.soNumber)}</td>
                      <td className="px-4 py-2.5">{String(r.customerName)}</td>
                      <td className="px-4 py-2.5">{String(r.warehouseName)}</td>
                      <td className="px-4 py-2.5">{formatDate(String(r.orderDate))}</td>
                      <td className="px-4 py-2.5">{String(r.status)}</td>
                      <td className="px-4 py-2.5 font-semibold">{formatCurrency(Number(r.totalAmount))}</td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
