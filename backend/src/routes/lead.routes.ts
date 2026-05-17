import { Router } from "express";
import {
  createLeadController,
  deleteLeadController,
  exportCsvController,
  getLeadController,
  listLeadsController,
  updateLeadController
} from "../controllers/lead.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createLeadSchema,
  leadIdParamSchema,
  leadListQuerySchema,
  updateLeadSchema
} from "../validators/lead.validator";

const leadRouter = Router();

leadRouter.use(requireAuth);

/**
 * @openapi
 * /leads:
 *   get:
 *     tags: [Leads]
 *     summary: List leads with filters, search, sort, and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [New, Contacted, Qualified, Lost]
 *       - in: query
 *         name: source
 *         schema:
 *           type: string
 *           enum: [Website, Instagram, Referral]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [latest, oldest]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Leads fetched
 */
leadRouter.get("/", validate(leadListQuerySchema), listLeadsController);

/**
 * @openapi
 * /leads/export/csv:
 *   get:
 *     tags: [Leads]
 *     summary: Export filtered leads as CSV
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file response
 */
leadRouter.get("/export/csv", validate(leadListQuerySchema), exportCsvController);

/**
 * @openapi
 * /leads/{id}:
 *   get:
 *     tags: [Leads]
 *     summary: Get lead by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lead fetched
 *       404:
 *         description: Lead not found
 */
leadRouter.get("/:id", validate(leadIdParamSchema), getLeadController);

/**
 * @openapi
 * /leads:
 *   post:
 *     tags: [Leads]
 *     summary: Create a lead
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, status, source]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               status:
 *                 type: string
 *                 enum: [New, Contacted, Qualified, Lost]
 *               source:
 *                 type: string
 *                 enum: [Website, Instagram, Referral]
 *     responses:
 *       201:
 *         description: Lead created
 */
leadRouter.post("/", requireRole("admin", "sales"), validate(createLeadSchema), createLeadController);

/**
 * @openapi
 * /leads/{id}:
 *   patch:
 *     tags: [Leads]
 *     summary: Update lead by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               status:
 *                 type: string
 *                 enum: [New, Contacted, Qualified, Lost]
 *               source:
 *                 type: string
 *                 enum: [Website, Instagram, Referral]
 *     responses:
 *       200:
 *         description: Lead updated
 */
leadRouter.patch(
  "/:id",
  requireRole("admin", "sales"),
  validate(leadIdParamSchema),
  validate(updateLeadSchema),
  updateLeadController
);

/**
 * @openapi
 * /leads/{id}:
 *   delete:
 *     tags: [Leads]
 *     summary: Delete lead by ID (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lead deleted
 *       403:
 *         description: Forbidden
 */
leadRouter.delete("/:id", requireRole("admin"), validate(leadIdParamSchema), deleteLeadController);

export default leadRouter;
