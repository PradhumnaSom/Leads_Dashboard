import mongoose, { FilterQuery } from "mongoose";
import { stringify } from "csv-stringify/sync";
import { ILead, Lead } from "../models/Lead";
import { ApiError } from "../utils/apiError";
import { PaginatedMeta, UserRole } from "../types";
import { escapeRegex, normalizeEmail, normalizeName } from "../utils/string";

interface LeadQuery {
  status?: "New" | "Contacted" | "Qualified" | "Lost";
  source?: "Website" | "Instagram" | "Referral";
  search?: string;
  sort?: "latest" | "oldest";
  page?: number;
  limit?: number;
}

interface LeadActor {
  userId: string;
  role: UserRole;
}

const buildLeadFilter = (query: LeadQuery, actor: LeadActor): FilterQuery<ILead> => {
  const filter: FilterQuery<ILead> = {};

  if (actor.role === "sales") {
    filter.createdBy = actor.userId;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.source) {
    filter.source = query.source;
  }

  if (query.search) {
    const escapedSearch = escapeRegex(query.search.trim());
    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } }
    ];
  }

  return filter;
};

export const createLead = async (input: Omit<ILead, "createdAt" | "updatedAt">): Promise<ILead> => {
  const lead = await Lead.create({
    ...input,
    name: normalizeName(input.name),
    email: normalizeEmail(input.email)
  });
  return lead.toObject();
};

export const getLeads = async (
  query: LeadQuery,
  actor: LeadActor
): Promise<{ leads: ILead[]; meta: PaginatedMeta }> => {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const skip = (page - 1) * limit;
  const sortDirection = query.sort === "oldest" ? 1 : -1;

  const filter = buildLeadFilter(query, actor);

  const [items, total] = await Promise.all([
    Lead.find(filter).sort({ createdAt: sortDirection }).skip(skip).limit(limit).lean(),
    Lead.countDocuments(filter)
  ]);

  return {
    leads: items,
    meta: {
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      limit
    }
  };
};

export const getLeadById = async (id: string, actor: LeadActor): Promise<ILead> => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid lead id");
  }

  const lead = await Lead.findById(id).lean();

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  if (actor.role !== "admin" && lead.createdBy.toString() !== actor.userId) {
    throw new ApiError(403, "Access denied for this lead");
  }

  return lead;
};

export const updateLeadById = async (
  id: string,
  updates: Partial<Pick<ILead, "name" | "email" | "status" | "source">>,
  actor: LeadActor
): Promise<ILead> => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid lead id");
  }

  const lead = await Lead.findById(id);

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  if (actor.role !== "admin" && lead.createdBy.toString() !== actor.userId) {
    throw new ApiError(403, "Access denied for this lead");
  }

  Object.assign(lead, updates);

  if (updates.name) {
    lead.name = normalizeName(updates.name);
  }

  if (updates.email) {
    lead.email = normalizeEmail(updates.email);
  }

  await lead.save();

  return lead.toObject();
};

export const deleteLeadById = async (id: string): Promise<void> => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid lead id");
  }

  const deleted = await Lead.findByIdAndDelete(id);

  if (!deleted) {
    throw new ApiError(404, "Lead not found");
  }
};

export const exportLeadsCsv = async (query: LeadQuery, actor: LeadActor): Promise<string> => {
  const filter = buildLeadFilter(query, actor);
  const sortDirection = query.sort === "oldest" ? 1 : -1;

  const rows = await Lead.find(filter)
    .sort({ createdAt: sortDirection })
    .select(["name", "email", "status", "source", "createdAt"])
    .lean();

  return stringify(rows, {
    header: true,
    columns: [
      { key: "name", header: "Name" },
      { key: "email", header: "Email" },
      { key: "status", header: "Status" },
      { key: "source", header: "Source" },
      { key: "createdAt", header: "Created At" }
    ]
  });
};
