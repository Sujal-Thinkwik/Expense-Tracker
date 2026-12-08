import { Router } from "express";
import {
  createTransactionController,
  listTransactionsController,
  transactionSummaryController,
} from "../controllers/transaction/transaction.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/summary", transactionSummaryController);
router.get("/", listTransactionsController);
router.post("/", createTransactionController);

export default router;
