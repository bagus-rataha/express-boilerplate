import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import {
  RegisterSchema,
  LoginSchema,
} from "./auth.validator";
import { ValidationError, UnauthorizedError } from "../../common/errors";
import { sendSuccess } from "../../common/utils/response";
import { env } from "../../common/config/env";
import { AuthRequest } from "../../common/middlewares/auth";

// Cookie options for refresh token
const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/api/auth",
};

// Helper: parse Zod errors to field errors
const parseZodErrors = (error: any) => {
  return error.errors.map((e: any) => ({
    field: e.path.join("."),
    message: e.message,
  }));
};

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const parsed = RegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(parseZodErrors(parsed.error));
      }

      const result = await authService.register(parsed.data);

      // Set refresh token cookie
      res.cookie("refreshToken", result.refreshToken, cookieOptions);

      sendSuccess(res, 201, "User registered successfully", result);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(parseZodErrors(parsed.error));
      }

      const result = await authService.login(parsed.data);

      // Set refresh token cookie
      res.cookie("refreshToken", result.refreshToken, cookieOptions);

      sendSuccess(res, 200, "Login successful", result);
    } catch (error) {
      next(error);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      // Dual mechanism: cookie first, fallback to body
      const refreshToken =
        req.cookies?.refreshToken || req.body?.refreshToken;

      if (!refreshToken) {
        throw new UnauthorizedError("Refresh token required");
      }

      const result = await authService.refresh(refreshToken);

      // Set new refresh token cookie
      res.cookie("refreshToken", result.refreshToken, cookieOptions);

      sendSuccess(res, 200, "Token refreshed successfully", result);
    } catch (error) {
      next(error);
    }
  },

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const refreshToken =
        req.cookies?.refreshToken || req.body?.refreshToken;

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      // Clear cookie
      res.clearCookie("refreshToken", { path: "/api/auth" });

      sendSuccess(res, 200, "Logged out successfully", null);
    } catch (error) {
      next(error);
    }
  },

  async logoutAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) {
        throw new UnauthorizedError();
      }

      await authService.logoutAll(req.userId);

      // Clear cookie
      res.clearCookie("refreshToken", { path: "/api/auth" });

      sendSuccess(res, 200, "Logged out from all devices", null);
    } catch (error) {
      next(error);
    }
  },
};
