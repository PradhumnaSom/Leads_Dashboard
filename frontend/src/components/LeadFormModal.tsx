import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lead } from "../types/lead";
import { LeadPayload } from "../services/lead.service";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  status: z.enum(["New", "Contacted", "Qualified", "Lost"]),
  source: z.enum(["Website", "Instagram", "Referral"])
});

interface LeadFormModalProps {
  isOpen: boolean;
  initialValue?: Lead;
  onClose: () => void;
  onSubmit: (value: LeadPayload) => Promise<void>;
}

const LeadFormModal = ({
  isOpen,
  initialValue,
  onClose,
  onSubmit
}: LeadFormModalProps): JSX.Element | null => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<LeadPayload>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      status: "New",
      source: "Website"
    }
  });

  useEffect(() => {
    if (initialValue) {
      reset({
        name: initialValue.name,
        email: initialValue.email,
        status: initialValue.status,
        source: initialValue.source
      });
      return;
    }

    reset({ name: "", email: "", status: "New", source: "Website" });
  }, [initialValue, reset]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-panel dark:bg-slate-900">
        <h3 className="text-xl font-bold">{initialValue ? "Update Lead" : "Create Lead"}</h3>
        <form
          className="mt-4 grid gap-4"
          onSubmit={handleSubmit(async (values) => {
            await onSubmit(values);
            onClose();
          })}
        >
          <label className="grid gap-1 text-sm">
            Name
            <input
              className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
              {...register("name")}
            />
            {errors.name ? <span className="text-xs text-red-500">{errors.name.message}</span> : null}
          </label>

          <label className="grid gap-1 text-sm">
            Email
            <input
              className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
              {...register("email")}
            />
            {errors.email ? <span className="text-xs text-red-500">{errors.email.message}</span> : null}
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Status
              <select
                className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
                {...register("status")}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Lost">Lost</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              Source
              <select
                className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
                {...register("source")}
              >
                <option value="Website">Website</option>
                <option value="Instagram">Instagram</option>
                <option value="Referral">Referral</option>
              </select>
            </label>
          </div>

          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              disabled={isSubmitting}
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-cyan-500"
            >
              {isSubmitting ? "Saving..." : initialValue ? "Save Changes" : "Create Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadFormModal;
