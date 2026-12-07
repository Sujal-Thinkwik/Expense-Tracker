import { Router } from "express";
import {
  createCategoryController,
  deleteCategoryController,
  listCategoriesController,
  updateCategoryController,
} from "../controllers/category/category.controller.js";
import { requireAuth, validateIdParam } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);
router.param("id", validateIdParam);

router.get("/", listCategoriesController);
router.post("/", createCategoryController);
router.put("/:id", updateCategoryController);
router.delete("/:id", deleteCategoryController);

export default router;
