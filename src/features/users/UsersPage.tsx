import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { usersApi } from "@/services/apiServices";
import type { AuditLog, PaginationMeta, UserRecord } from "@/types/api.types";
import { formatDateTime } from "@/lib/utils";

const AVAILABLE_ROLES = ["Super Admin", "Admin", "Warehouse Manager", "Employee", "Accountant"];

export function UsersPage() {
  const [tab, setTab] = useState<"users" | "audit">("users");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("Employee");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "users") {
        const res = await usersApi.getAll({ page, pageSize: 15 });
        setUsers(res.data);
        setPagination(res.pagination);
      } else {
        const res = await usersApi.getAuditLogs({ page, pageSize: 20 });
        setLogs(res.data);
        setPagination(res.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await usersApi.create({ email, password, firstName, lastName, roles: [role] });
      setEmail(""); setPassword(""); setFirstName(""); setLastName("");
      setOpen(false);
      await load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to create user.");
    }
  };

  const userColumns: Column<UserRecord>[] = [
    { key: "name", header: "Full Name", render: (u) => <span className="font-medium text-slate-900">{u.fullName}</span> },
    { key: "email", header: "Email", render: (u) => u.email },
    { key: "roles", header: "Roles", render: (u) => u.roles.join(", ") || "—" },
    { key: "status", header: "Status", render: (u) => <StatusBadge status={u.isActive ? "Active" : "Inactive"} /> },
    { key: "login", header: "Last Login", render: (u) => formatDateTime(u.lastLoginAt) },
  ];

  const auditColumns: Column<AuditLog>[] = [
    { key: "date", header: "Timestamp", render: (a) => formatDateTime(a.createdAt) },
    { key: "user", header: "User", render: (a) => a.userName ?? a.userId },
    { key: "action", header: "Action", render: (a) => <StatusBadge status={a.action} /> },
    { key: "entity", header: "Entity", render: (a) => `${a.entityType} ${a.entityId ? `#${a.entityId}` : ""}` },
    { key: "ip", header: "IP Address", render: (a) => a.ipAddress ?? "—" },
  ];

  return (
    <div>
      <PageHeader
        title="Users & Audit Logs"
        description="Manage role-based access control and inspect security audit trail"
        actions={
          tab === "users" ? (
            <button type="button" onClick={() => { setError(null); setOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add User
            </button>
          ) : undefined
        }
      />

      <div className="mb-4 flex gap-2 border-b border-slate-200">
        <button type="button" onClick={() => { setTab("users"); setPage(1); }} className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "users" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500"}`}>
          Users
        </button>
        <button type="button" onClick={() => { setTab("audit"); setPage(1); }} className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "audit" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500"}`}>
          Audit Logs
        </button>
      </div>

      {tab === "users" ? (
        <DataTable columns={userColumns} data={users} keyExtractor={(u) => u.id} loading={loading} pagination={pagination} onPageChange={setPage} />
      ) : (
        <DataTable columns={auditColumns} data={logs} keyExtractor={(l) => l.id} loading={loading} pagination={pagination} onPageChange={setPage} />
      )}

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create User">
        {error && <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-sm text-rose-700">{error}</div>}
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">First Name *</label>
              <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Last Name *</label>
              <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Password *</label>
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Role *</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {AVAILABLE_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Create User</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
