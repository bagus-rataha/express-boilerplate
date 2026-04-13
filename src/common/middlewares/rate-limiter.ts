import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { AuthRequest } from "./auth";

// Rate limit untuk public endpoints (login, register) — per IP
export const publicLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_PUBLIC_WINDOW_MS,
  max: env.RATE_LIMIT_PUBLIC_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later",
    data: null,
  },
});

// Rate limit untuk authenticated endpoints — per userId
export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
  max: env.RATE_LIMIT_AUTH_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthRequest;
    return authReq.userId || req.ip || "unknown";
  },
  message: {
    success: false,
    message: "Too many requests, please try again later",
    data: null,
  },
});
