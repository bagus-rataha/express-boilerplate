import { Router } from "express";
import { authController } from "./auth.controller";
import { authMiddleware } from "../../common/middlewares/auth";
import { publicLimiter } from "../../common/middlewares/rate-limiter";

const router = Router();

router.post("/register", publicLimiter, authController.register);
router.post("/login", publicLimiter, authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authMiddleware, authController.logout);
router.post("/logout-all", authMiddleware, authController.logoutAll);

export default router;
