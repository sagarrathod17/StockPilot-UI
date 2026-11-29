import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { suppliersApi } from "@/services/apiServices";
import type { PaginationMeta, Supplier } from "@/types/api.types";

export function SuppliersPage() {
  const [items, setItems] = useState<Supplier[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await suppliersApi.getAll({ page, pageSize: 15, search: search || undefined });
      setItems(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await suppliersApi.create({ name, contactPerson, email, phone, isActive: true });
    setName(""); setContactPerson(""); setEmail(""); setPhone("");
    setOpen(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this supplier?")) return;
    try {
      await suppliersApi.delete(id);
      await load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to delete.");
    }
  };

  const columns: Column<Supplier>[] = [
    { key: "name", header: "Supplier", render: (s) => <span className="font-medium text-slate-900">{s.name}</span> },
    { key: "contact", header: "Contact", render: (s) => s.contactPerson ?? "—" },
    { key: "email", header: "Email", render: (s) => s.email ?? "—" },
    { key: "phone", header: "Phone", render: (s) => s.phone ?? "—" },
    { key: "status", header: "Status", render: (s) => <StatusBadge status={s.isActive ? "Active" : "Inactive"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (s) => (
        <button type="button" onClick={() => handleDelete(s.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description="Manage vendor contacts and procurement partners"
        actions={
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Add Supplier
          </button>
        }
      />
      <DataTable columns={columns} data={items} keyExtractor={(s) => s.id} loading={loading} search={search} onSearchChange={setSearch} pagination={pagination} onPageChange={setPage} />
      <ModalDialog open={open} onClose={() => setOpen(false)} title="New Supplier">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Company Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Contact Person</label>
            <input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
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
