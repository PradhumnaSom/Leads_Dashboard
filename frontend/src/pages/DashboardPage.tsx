import { Download, MoonStar, Plus, Sun } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import LeadFormModal from "../components/LeadFormModal";
import LeadsTable from "../components/LeadsTable";
import Pagination from "../components/Pagination";
import { useDebounce } from "../hooks/useDebounce";
import {
  createLeadRequest,
  deleteLeadRequest,
  exportLeadsCsvRequest,
  fetchLeads,
  LeadPayload,
  updateLeadRequest
} from "../services/lead.service";
import { useAuthStore } from "../store/authStore";
import { Lead, LeadFilters, PaginationMeta } from "../types/lead";
import { downloadBlob } from "../utils/download";

const defaultMeta: PaginationMeta = {
  total: 0,
  page: 1,
  totalPages: 1,
  limit: 10
};

const DashboardPage = (): JSX.Element => {
  const { user, logout } = useAuthStore();
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("theme") === "dark");
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | undefined>(undefined);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [filters, setFilters] = useState<LeadFilters>({
    sort: "latest",
    page: 1,
    limit: 10
  });
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  const appliedFilters = useMemo(() => filters, [filters]);

  const loadLeads = async (): Promise<void> => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchLeads(appliedFilters);
      setLeads(response.data);
      setMeta(response.meta);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Unable to fetch leads";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedFilters]);

  const onSubmitLead = async (values: LeadPayload): Promise<void> => {
    try {
      if (editingLead) {
        await updateLeadRequest(editingLead._id, values);
        toast.success("Lead updated");
      } else {
        await createLeadRequest(values);
        toast.success("Lead created");
      }
      setEditingLead(undefined);
      await loadLeads();
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Save failed";
      toast.error(message);
      throw submitError;
    }
  };

  const onDeleteLead = async (id: string): Promise<void> => {
    if (!window.confirm("Delete this lead?")) {
      return;
    }

    try {
      await deleteLeadRequest(id);
      toast.success("Lead deleted");
      await loadLeads();
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : "Delete failed";
      toast.error(message);
    }
  };

  const onExportCsv = async (): Promise<void> => {
    try {
      const blob = await exportLeadsCsvRequest(appliedFilters);
      downloadBlob(blob, "smart-leads-export.csv");
      toast.success("CSV exported");
    } catch (exportError) {
      const message = exportError instanceof Error ? exportError.message : "CSV export failed";
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <header className="animate-fade-up mb-8 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-panel backdrop-blur dark:border-slate-700 dark:bg-slate-900/75">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-cyan-600">Smart Leads Dashboard</p>
            <h1 className="text-3xl font-extrabold">Revenue Pipeline Command Center</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Welcome {user?.name} ({user?.role === "admin" ? "Admin" : "Sales User"})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="rounded-xl border border-slate-300 p-2"
              onClick={() => setDarkMode((value) => !value)}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={18} /> : <MoonStar size={18} />}
            </button>
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <Download size={16} /> Export CSV
            </button>
            <button onClick={() => logout()} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="animate-fade-up mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/75 md:grid-cols-5">
        <input
          placeholder="Search name or email"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none md:col-span-2"
        />

        <select
          value={filters.status ?? ""}
          onChange={(event) =>
            setFilters((prev) => ({
              ...prev,
              status: (event.target.value || undefined) as LeadFilters["status"],
              page: 1
            }))
          }
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Qualified">Qualified</option>
          <option value="Lost">Lost</option>
        </select>

        <select
          value={filters.source ?? ""}
          onChange={(event) =>
            setFilters((prev) => ({
              ...prev,
              source: (event.target.value || undefined) as LeadFilters["source"],
              page: 1
            }))
          }
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">All Sources</option>
          <option value="Website">Website</option>
          <option value="Instagram">Instagram</option>
          <option value="Referral">Referral</option>
        </select>

        <div className="flex gap-2">
          <select
            value={filters.sort ?? "latest"}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, sort: event.target.value as "latest" | "oldest", page: 1 }))
            }
            className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
          </select>
          <button
            onClick={() => {
              setEditingLead(undefined);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white dark:bg-cyan-500"
          >
            <Plus size={15} /> Add
          </button>
        </div>
      </section>

      {loading ? <div className="rounded-2xl bg-white/80 p-10 text-center">Loading leads...</div> : null}

      {!loading && error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {!loading && !error && leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/70">
          No leads match your filters. Create a new lead to get started.
        </div>
      ) : null}

      {!loading && !error && leads.length > 0 ? (
        <div className="space-y-4">
          <LeadsTable
            leads={leads}
            onEdit={(lead) => {
              setEditingLead(lead);
              setModalOpen(true);
            }}
            onDelete={onDeleteLead}
            canDelete={user?.role === "admin"}
          />
          <Pagination meta={meta} onChange={(page) => setFilters((prev) => ({ ...prev, page }))} />
        </div>
      ) : null}

      <LeadFormModal
        isOpen={isModalOpen}
        initialValue={editingLead}
        onClose={() => {
          setModalOpen(false);
          setEditingLead(undefined);
        }}
        onSubmit={onSubmitLead}
      />
    </div>
  );
};

export default DashboardPage;
