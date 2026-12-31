import { UiCopy } from "@/components/UiCopy";
import { AdminLayout } from "@/components/AdminLayout";
import { listAdminUsers } from "@/lib/admin-api";
import { ROLE_COLORS, ROLE_LABELS, STATUS_COLORS, type AdminUserRow } from "@/types/admin";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, RefreshCw, Search, User } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-users", search, role, status, page],
    queryFn: async () => {
      const response = await listAdminUsers({ search, role, status, page, limit: 20 });
      if (!response.success || !response.data) {
        throw new Error(response.error ?? "Could not load users.");
      }
      return response.data;
    },
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  const users: AdminUserRow[] = data?.users ?? [];
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold"><UiCopy>{"Users"}</UiCopy></h1>
            <p className="text-sm text-muted-foreground mt-0.5">{total}{" "}<UiCopy>{"total users"}</UiCopy></p>
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <RefreshCw className="w-4 h-4" />{" "}<UiCopy>{"Refresh"}</UiCopy></button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by email or name..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none">
            <option value=""><UiCopy>{"All Roles"}</UiCopy></option>
            <option value="free"><UiCopy>{"Free"}</UiCopy></option>
            <option value="pro"><UiCopy>{"Pro"}</UiCopy></option>
            <option value="pro_plus"><UiCopy>{"Music Pro"}</UiCopy></option>
            <option value="business"><UiCopy>{"Business"}</UiCopy></option>
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none">
            <option value=""><UiCopy>{"All Status"}</UiCopy></option>
            <option value="active"><UiCopy>{"Active"}</UiCopy></option>
            <option value="banned"><UiCopy>{"Banned"}</UiCopy></option>
            <option value="restricted"><UiCopy>{"Restricted"}</UiCopy></option>
            <option value="pending"><UiCopy>{"Pending"}</UiCopy></option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"User"}</UiCopy></th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"Role"}</UiCopy></th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"Status"}</UiCopy></th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"Request Analysis"}</UiCopy></th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"Joined"}</UiCopy></th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"><UiCopy>{"Actions"}</UiCopy></th>
                </tr>
              </thead>
              <tbody>
                {isLoading && Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 rounded bg-muted/40 animate-pulse" /></td>
                    ))}
                  </tr>
                ))}
                {isError && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center" role="alert">
                      <p className="text-sm text-destructive">
                        {error instanceof Error ? error.message : "Could not load users."}
                      </p>
                      <button
                        type="button"
                        onClick={() => void refetch()}
                        className="mt-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted"
                      ><UiCopy>{"Retry"}</UiCopy></button>
                    </td>
                  </tr>
                )}
                {!isLoading && !isError && users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {u.first_name?.charAt(0) || u.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{u.first_name} {u.last_name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium", ROLE_COLORS[u.role])}>
                        {ROLE_LABELS[u.role] ?? u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium capitalize", STATUS_COLORS[u.status])}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 text-xs">
                        <span className="text-muted-foreground"><UiCopy>{"Today"}</UiCopy></span>
                        <span className="text-right font-semibold tabular-nums text-foreground">{u.daily_usage.toLocaleString()}</span>
                        <span className="text-muted-foreground"><UiCopy>{"Total"}</UiCopy></span>
                        <span className="text-right font-semibold tabular-nums text-foreground">{u.total_usage.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to="/admin/users/$id"
                        params={{ id: String(u.id) }}
                        className="text-xs text-primary hover:underline font-medium"
                      ><UiCopy>{"Manage →"}</UiCopy></Link>
                    </td>
                  </tr>
                ))}
                {!isLoading && !isError && users.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-muted-foreground"><UiCopy>{"No users found"}</UiCopy></td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <p className="text-sm text-muted-foreground"><UiCopy>{"Page"}</UiCopy>{" "}{page}{" "}<UiCopy>{"of"}</UiCopy>{" "}{pages}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-40 transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                  className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-40 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
