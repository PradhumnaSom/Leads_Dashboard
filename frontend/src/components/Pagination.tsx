import { PaginationMeta } from "../types/lead";

interface PaginationProps {
  meta: PaginationMeta;
  onChange: (page: number) => void;
}

const Pagination = ({ meta, onChange }: PaginationProps): JSX.Element => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-500">
        Showing page {meta.page} of {meta.totalPages} ({meta.total} total leads)
      </p>
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
          disabled={meta.page <= 1}
          onClick={() => onChange(meta.page - 1)}
        >
          Previous
        </button>
        <button
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onChange(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
