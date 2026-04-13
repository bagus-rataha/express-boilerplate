import { Request, Response, NextFunction } from "express";
import { AppError, ValidationError } from "../errors";
import { logger } from "./logger";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // Validation error — return errors field
  if (err instanceof ValidationError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
      errors: err.errors,
    });
  }

  // Known app error
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
    });
  }

  // Unexpected error
  logger.error(err, "Unhandled error");

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    data: null,
  });
};
