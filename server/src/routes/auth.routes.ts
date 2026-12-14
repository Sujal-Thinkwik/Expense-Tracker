import { Router } from "express";
import { signupController } from "../controllers/auth/signup.controller.js";
import { signinController } from "../controllers/auth/signin.controller.js";
import { logoutController } from "../controllers/auth/logout.controller.js";
import { refreshController } from "../controllers/auth/refresh.controller.js";
import { resendOtpController, verifyOtpController } from "../controllers/auth/twoFactor.controller.js";
import { forgotPasswordController, resetPasswordController } from "../controllers/auth/passwordReset.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup",  signupController);
router.post("/signin",  signinController);
router.post("/verify-otp", verifyOtpController);
router.post("/resend-otp", resendOtpController);
router.post("/refresh", refreshController);
router.post("/logout", requireAuth, logoutController);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password", resetPasswordController);

export default router;
