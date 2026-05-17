import { Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  createLead,
  deleteLeadById,
  exportLeadsCsv,
  getLeadById,
  getLeads,
  updateLeadById
} from "../services/lead.service";
import { ApiError } from "../utils/apiError";

const getActor = (req: AuthenticatedRequest): { userId: string; role: "admin" | "sales" } => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }

  return req.user;
};

export const createLeadController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const actor = getActor(req);
  const lead = await createLead({ ...req.body, createdBy: actor.userId });
  sendSuccess(res, 201, "Lead created successfully", lead);
});

export const listLeadsController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const actor = getActor(req);
  const query = {
    status: req.query.status as "New" | "Contacted" | "Qualified" | "Lost" | undefined,
    source: req.query.source as "Website" | "Instagram" | "Referral" | undefined,
    search: req.query.search as string | undefined,
    sort: req.query.sort as "latest" | "oldest" | undefined,
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined
  };

  const result = await getLeads(query, actor);
  sendSuccess(res, 200, "Leads fetched successfully", result.leads, result.meta);
});

export const getLeadController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const actor = getActor(req);
  const lead = await getLeadById(req.params.id, actor);
  sendSuccess(res, 200, "Lead fetched successfully", lead);
});

export const updateLeadController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const actor = getActor(req);
  const lead = await updateLeadById(req.params.id, req.body, actor);
  sendSuccess(res, 200, "Lead updated successfully", lead);
});

export const deleteLeadController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await deleteLeadById(req.params.id);
  sendSuccess(res, 200, "Lead deleted successfully");
});

export const exportCsvController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const actor = getActor(req);
  const csv = await exportLeadsCsv(
    {
      status: req.query.status as "New" | "Contacted" | "Qualified" | "Lost" | undefined,
      source: req.query.source as "Website" | "Instagram" | "Referral" | undefined,
      search: req.query.search as string | undefined,
      sort: req.query.sort as "latest" | "oldest" | undefined
    },
    actor
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
  res.status(200).send(csv);
});
