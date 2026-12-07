import { Router } from "express";
import {
  createRecurringEntryController,
  deleteRecurringEntryController,
  listRecurringEntriesController,
  updateRecurringEntryController,
} from "../controllers/recurring/recurring.controller.js";
import { requireAuth, validateIdParam } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);
router.param("id", validateIdParam);

router.get("/", listRecurringEntriesController);
router.post("/", createRecurringEntryController);
router.put("/:id", updateRecurringEntryController);
router.delete("/:id", deleteRecurringEntryController);

export default router;
