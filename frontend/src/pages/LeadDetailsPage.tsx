import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchLeadById } from "../services/lead.service";
import { Lead } from "../types/lead";

const LeadDetailsPage = (): JSX.Element => {
  const { leadId } = useParams();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!leadId) {
      return;
    }

    const loadLead = async (): Promise<void> => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchLeadById(leadId);
        setLead(data);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Unable to fetch lead";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    void loadLead();
  }, [leadId]);

  if (loading) {
    return <div className="grid min-h-screen place-items-center">Loading lead details...</div>;
  }

  if (error) {
    return <div className="grid min-h-screen place-items-center text-rose-600">{error}</div>;
  }

  if (!lead) {
    return <div className="grid min-h-screen place-items-center">Lead not found</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white/85 p-6 shadow-panel dark:border-slate-700 dark:bg-slate-900/80">
        <p className="text-sm uppercase tracking-[0.12em] text-cyan-600">Lead Details</p>
        <h1 className="mt-2 text-3xl font-bold">{lead.name}</h1>

        <dl className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-slate-500">Email</dt>
            <dd>{lead.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Status</dt>
            <dd>{lead.status}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Source</dt>
            <dd>{lead.source}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Created</dt>
            <dd>{new Date(lead.createdAt).toLocaleString()}</dd>
          </div>
        </dl>

        <Link
          to="/dashboard"
          className="mt-8 inline-block rounded-xl border border-slate-300 px-4 py-2 text-sm"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
};

export default LeadDetailsPage;
