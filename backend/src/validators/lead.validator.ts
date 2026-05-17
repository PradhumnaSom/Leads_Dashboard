import { z } from "zod";

const statusEnum = z.enum(["New", "Contacted", "Qualified", "Lost"]);
const sourceEnum = z.enum(["Website", "Instagram", "Referral"]);

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    status: statusEnum,
    source: sourceEnum
  })
});

export const updateLeadSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).optional(),
      email: z.string().trim().email().optional(),
      status: statusEnum.optional(),
      source: sourceEnum.optional()
    })
    .refine((value) => Object.keys(value).length > 0, "At least one field is required")
});

export const leadListQuerySchema = z.object({
  query: z.object({
    status: statusEnum.optional(),
    source: sourceEnum.optional(),
    search: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value && value.length > 0 ? value : undefined)),
    sort: z.enum(["latest", "oldest"]).optional().default("latest"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce
      .number()
      .int()
      .positive()
      .default(10)
      .refine((value) => value === 10, {
        message: "Only 10 records per page are supported"
      })
  })
});

export const leadIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid lead id")
  })
});
