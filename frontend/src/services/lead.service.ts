import { api } from "./api";
import { ApiSuccessResponse } from "../types/api";
import { Lead, LeadFilters, PaginationMeta } from "../types/lead";

export interface LeadListResponse {
  data: Lead[];
  meta: PaginationMeta;
}

export interface LeadPayload {
  name: string;
  email: string;
  status: "New" | "Contacted" | "Qualified" | "Lost";
  source: "Website" | "Instagram" | "Referral";
}

export const fetchLeads = async (filters: LeadFilters): Promise<LeadListResponse> => {
  const response = await api.get<ApiSuccessResponse<Lead[], PaginationMeta>>("/leads", {
    params: filters
  });

  return {
    data: response.data.data,
    meta: response.data.meta as PaginationMeta
  };
};

export const fetchLeadById = async (id: string): Promise<Lead> => {
  const response = await api.get<ApiSuccessResponse<Lead>>(`/leads/${id}`);
  return response.data.data;
};

export const createLeadRequest = async (payload: LeadPayload): Promise<Lead> => {
  const response = await api.post<ApiSuccessResponse<Lead>>("/leads", payload);
  return response.data.data;
};

export const updateLeadRequest = async (id: string, payload: Partial<LeadPayload>): Promise<Lead> => {
  const response = await api.patch<ApiSuccessResponse<Lead>>(`/leads/${id}`, payload);
  return response.data.data;
};

export const deleteLeadRequest = async (id: string): Promise<void> => {
  await api.delete(`/leads/${id}`);
};

export const exportLeadsCsvRequest = async (filters: LeadFilters): Promise<Blob> => {
  const response = await api.get("/leads/export/csv", {
    params: filters,
    responseType: "blob"
  });

  return response.data as Blob;
};
