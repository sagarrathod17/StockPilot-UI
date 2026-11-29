import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { brandsApi } from "@/services/apiServices";
import type { Brand, PaginationMeta } from "@/types/api.types";

export function BrandsPage() {
  const [items, setItems] = useState<Brand[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await brandsApi.getAll({ page, pageSize: 20, search: search || undefined });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await brandsApi.create({ name, description, isActive: true });
    setName("");
    setDescription("");
    setOpen(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this brand?")) return;
    try {
      await brandsApi.delete(id);
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to delete.");
    }
  };

  const columns: Column<Brand>[] = [
    { key: "name", header: "Brand Name", render: (b) => <span className="font-medium text-slate-900">{b.name}</span> },
    { key: "desc", header: "Description", render: (b) => b.description ?? "—" },
    { key: "status", header: "Status", render: (b) => <StatusBadge status={b.isActive ? "Active" : "Inactive"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (b) => (
        <button type="button" onClick={() => handleDelete(b.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Brands"
        description="Manage product brands and manufacturers"
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Add Brand
          </button>
        }
      />
      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(b) => b.id}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        pagination={pagination}
        onPageChange={setPage}
      />
      <ModalDialog open={open} onClose={() => setOpen(false)} title="New Brand">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" rows={3} />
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
