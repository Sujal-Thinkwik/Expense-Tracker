import { Router } from "express";
import {
  changePasswordController,
  createPasswordController,
  getProfileController,
  signOutOthersController,
  twoFactorController,
  updateProfileController,
} from "../controllers/user/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/me", getProfileController);
router.put("/me", updateProfileController);
router.put("/me/password", changePasswordController);
router.post("/me/create-password", createPasswordController);
router.post("/me/sign-out-others", signOutOthersController);
router.put("/me/two-factor", twoFactorController);

export default router;
