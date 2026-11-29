import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { warehousesApi } from "@/services/apiServices";
import type { PaginationMeta, Warehouse } from "@/types/api.types";

export function WarehousesPage() {
  const [items, setItems] = useState<Warehouse[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await warehousesApi.getAll({ page, pageSize: 20, search: search || undefined });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await warehousesApi.create({ name, code, phone, addressLine1, isActive: true });
    setName("");
    setCode("");
    setPhone("");
    setAddressLine1("");
    setOpen(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this warehouse?")) return;
    try {
      await warehousesApi.delete(id);
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to delete.");
    }
  };

  const columns: Column<Warehouse>[] = [
    { key: "code", header: "Code", render: (w) => <span className="font-mono text-xs font-semibold text-slate-900">{w.code}</span> },
    { key: "name", header: "Warehouse Name", render: (w) => <span className="font-medium text-slate-900">{w.name}</span> },
    { key: "address", header: "Address", render: (w) => w.addressLine1 ?? "—" },
    { key: "phone", header: "Phone", render: (w) => w.phone ?? "—" },
    { key: "status", header: "Status", render: (w) => <StatusBadge status={w.isActive ? "Active" : "Inactive"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (w) => (
        <button type="button" onClick={() => handleDelete(w.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Warehouses"
        description="Manage storage facilities and distribution centers"
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Add Warehouse
          </button>
        }
      />
      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(w) => w.id}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        pagination={pagination}
        onPageChange={setPage}
      />
      <ModalDialog open={open} onClose={() => setOpen(false)} title="New Warehouse">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Code *</label>
              <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="WH-001" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Main Warehouse" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Address</label>
            <input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
