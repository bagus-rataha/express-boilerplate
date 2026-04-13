import { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "../errors";
import { verifyAccessToken } from "../utils/jwt";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Missing authorization token");
    }

    const token = authHeader.split(" ")[1];
    const payload = verifyAccessToken(token);

    req.userId = payload.userId;
    req.userRole = payload.role;

    next();
  } catch (error) {
    next(new UnauthorizedError("Invalid or expired token"));
  }
};
