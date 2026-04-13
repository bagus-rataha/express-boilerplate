import { Response, NextFunction } from "express";
import { userService } from "./user.service";
import { UpdateProfileSchema } from "./user.validator";
import { ValidationError, UnauthorizedError } from "../../common/errors";
import { sendSuccess } from "../../common/utils/response";
import { AuthRequest } from "../../common/middlewares/auth";

// Helper: parse Zod errors to field errors
const parseZodErrors = (error: any) => {
  return error.errors.map((e: any) => ({
    field: e.path.join("."),
    message: e.message,
  }));
};

export const userController = {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) throw new UnauthorizedError();

      const user = await userService.getProfile(req.userId);
      sendSuccess(res, 200, "Profile retrieved successfully", user);
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.userId) throw new UnauthorizedError();

      // Validate input
      const parsed = UpdateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(parseZodErrors(parsed.error));
      }

      const user = await userService.updateProfile(req.userId, parsed.data);
      sendSuccess(res, 200, "Profile updated successfully", user);
    } catch (error) {
      next(error);
    }
  },

  async listUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await userService.listUsers();
      sendSuccess(res, 200, "Users retrieved successfully", users);
    } catch (error) {
      next(error);
    }
  },
};
