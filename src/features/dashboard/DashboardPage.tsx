import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  Package,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { dashboardApi } from "@/services/apiServices";
import type { DashboardSummary } from "@/types/api.types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const PIE_COLORS = ["#2563eb", "#059669", "#d97706", "#7c3aed", "#0891b2"];

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dashboardApi
      .getSummary()
      .then((res) => setSummary(res.data))
      .catch(() => setError("Failed to load dashboard summary."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Real-time inventory and warehouse overview" />
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading dashboard metrics...
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Real-time inventory and warehouse overview" />
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error ?? "Unable to load dashboard."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Real-time inventory and warehouse overview" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Products" value={summary.totalProducts} icon={Package} tone="blue" />
        <StatCard title="Warehouses" value={summary.totalWarehouses} icon={Warehouse} tone="slate" />
        <StatCard title="Suppliers" value={summary.totalSuppliers} icon={Truck} tone="blue" />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(summary.totalInventoryValue)}
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          title="Low Stock"
          value={summary.lowStockProductsCount}
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Out of Stock"
          value={summary.outOfStockProductsCount}
          icon={Boxes}
          tone="rose"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Stock In vs Stock Out (Last 14 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.stockInVsOut}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="stockIn" name="Stock In" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="stockOut" name="Stock Out" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Inventory Value by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.inventoryValueByCategory}
                  dataKey="totalValue"
                  nameKey="categoryName"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {summary.inventoryValueByCategory.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Recent Inventory Transactions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2">Product</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">No transactions yet.</td>
                  </tr>
                ) : (
                  summary.recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 font-medium text-slate-900">{tx.productName}</td>
                      <td className="py-2.5"><StatusBadge status={tx.transactionTypeName} /></td>
                      <td className={`py-2.5 font-semibold ${tx.quantity >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {tx.quantity >= 0 ? `+${tx.quantity}` : tx.quantity}
                      </td>
                      <td className="py-2.5 text-slate-500">{formatDateTime(tx.transactionDate)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Low Stock Alerts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2">Product</th>
                  <th className="py-2">Warehouse</th>
                  <th className="py-2">On Hand</th>
                  <th className="py-2">Reorder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.lowStockItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">All stock levels are healthy.</td>
                  </tr>
                ) : (
                  summary.lowStockItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 font-medium text-slate-900">{item.productName}</td>
                      <td className="py-2.5 text-slate-600">{item.warehouseName}</td>
                      <td className="py-2.5 font-semibold text-amber-600">{item.quantityOnHand}</td>
                      <td className="py-2.5 text-slate-500">{item.reorderLevel}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
