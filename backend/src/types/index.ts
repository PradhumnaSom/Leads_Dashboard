export type UserRole = "admin" | "sales";

export type LeadStatus = "New" | "Contacted" | "Qualified" | "Lost";
export type LeadSource = "Website" | "Instagram" | "Referral";

export interface AuthPayload {
  userId: string;
  role: UserRole;
}

export interface PaginatedMeta {
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}
