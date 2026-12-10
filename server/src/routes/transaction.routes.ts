import { Router } from "express";
import {
  createTransactionController,
  deleteTransactionController,
  listTransactionsController,
  transactionSummaryController,
  updateTransactionController,
} from "../controllers/transaction/transaction.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/summary", transactionSummaryController);
router.get("/", listTransactionsController);
router.post("/", createTransactionController);
router.patch("/:id", updateTransactionController);
router.delete("/:id", deleteTransactionController);

export default router;
