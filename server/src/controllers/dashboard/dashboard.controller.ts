import type { Request, Response } from "express";
import { z } from "zod";
import { getUserId } from "../../middleware/auth.middleware.js";
import { getDashboard } from "../../services/dashboard.service.js";
import { successResponse } from "../../utils/apiResponse.js";

// ?year=2026; anything else means this year.
const yearSchema = z.coerce.number().int().min(2000).max(2100).optional().catch(undefined);

// GET /dashboard?year=2026
export const dashboardController = async (req: Request, res: Response) => {
  const year = yearSchema.parse(req.query.year) ?? new Date().getFullYear();
  const dashboard = await getDashboard(getUserId(res), year);
  res.json(successResponse("Dashboard fetched", dashboard));
};
