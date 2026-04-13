import { Router } from "express";
import { userController } from "./user.controller";
import { authMiddleware } from "../../common/middlewares/auth";
import { authLimiter } from "../../common/middlewares/rate-limiter";

const router = Router();

router.use(authMiddleware);
router.use(authLimiter);

router.get("/me", userController.getProfile);
router.put("/me", userController.updateProfile);
router.get("/", userController.listUsers);

export default router;
