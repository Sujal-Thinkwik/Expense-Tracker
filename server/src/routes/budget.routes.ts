import { Router } from "express";
import {
  createBudgetController,
  deleteBudgetController,
  listBudgetsController,
  updateBudgetController,
} from "../controllers/budget/budget.controller.js";
import { requireAuth, validateIdParam } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);
router.param("id", validateIdParam);

router.get("/", listBudgetsController);
router.post("/", createBudgetController);
router.put("/:id", updateBudgetController);
router.delete("/:id", deleteBudgetController);

export default router;
