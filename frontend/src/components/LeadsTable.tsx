import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Lead } from "../types/lead";

interface LeadsTableProps {
  leads: Lead[];
  onEdit: (lead: Lead) => void;
  onDelete: (leadId: string) => void;
  canDelete: boolean;
}

const statusClassMap: Record<Lead["status"], string> = {
  New: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200",
  Contacted: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200",
  Qualified: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200",
  Lost: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
};

const LeadsTable = ({ leads, onEdit, onDelete, canDelete }: LeadsTableProps): JSX.Element => {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/85 dark:border-slate-700 dark:bg-slate-900/80">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700">
          <tr>
            <th className="px-4 py-3">Lead</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr
              key={lead._id}
              className="border-b border-slate-100 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/40"
            >
              <td className="px-4 py-3">
                <Link
                  className="font-semibold text-slate-900 hover:text-cyan-600 dark:text-slate-100"
                  to={`/leads/${lead._id}`}
                >
                  {lead.name}
                </Link>
                <p className="text-xs text-slate-500">{lead.email}</p>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassMap[lead.status]}`}
                >
                  {lead.status}
                </span>
              </td>
              <td className="px-4 py-3">{lead.source}</td>
              <td className="px-4 py-3">{new Date(lead.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-cyan-400 hover:text-cyan-600 dark:border-slate-700"
                    onClick={() => onEdit(lead)}
                  >
                    <Pencil size={16} />
                  </button>
                  {canDelete ? (
                    <button
                      className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:border-rose-400 dark:border-slate-700"
                      onClick={() => onDelete(lead._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeadsTable;
