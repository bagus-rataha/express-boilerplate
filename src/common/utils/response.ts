import { Response } from "express";

interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

interface ErrorResponse {
  success: false;
  message: string;
  data: null;
  errors?: { field: string; message: string }[];
}

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  } satisfies SuccessResponse<T>);
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: { field: string; message: string }[],
): Response => {
  const response: ErrorResponse = {
    success: false,
    message,
    data: null,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
