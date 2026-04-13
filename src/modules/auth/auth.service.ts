import { prisma } from "../../common/config/database";
import { env } from "../../common/config/env";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../common/utils/jwt";
import { hashPassword, comparePassword } from "../../common/utils/password";
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from "../../common/errors";
import { RegisterInput, LoginInput } from "./auth.validator";

// Parse duration string to milliseconds
const parseDuration = (duration: string): number => {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7d

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    case "d": return value * 24 * 60 * 60 * 1000;
    default: return 7 * 24 * 60 * 60 * 1000;
  }
};

export const authService = {
  async register(input: RegisterInput) {
    // Check existing user
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new ConflictError("Email already registered");
    }

    // Create user
    const hashedPassword = await hashPassword(input.password);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        password: hashedPassword,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    // Save refresh token to DB
    const expiredAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRE));
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiredAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async login(input: LoginInput) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Verify password
    const valid = await comparePassword(input.password, user.password);
    if (!valid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    // Save refresh token to DB
    const expiredAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRE));
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiredAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async refresh(refreshToken: string) {
    // 1. Validate JWT first (cheap, in-memory)
    let payload: { userId: string };
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    // 2. Check token exists in DB (revoke check)
    const existing = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!existing) {
      throw new UnauthorizedError("Refresh token revoked");
    }

    // 3. Check user still exists
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // 4. Delete old refresh token
    await prisma.refreshToken.delete({
      where: { id: existing.id },
    });

    // 5. Generate new tokens (rotation)
    const newAccessToken = generateAccessToken(user.id, user.role);
    const newRefreshToken = generateRefreshToken(user.id);

    // 6. Save new refresh token
    const expiredAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRE));
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: user.id,
        expiredAt,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async logout(refreshToken: string) {
    // Delete refresh token from DB
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  },

  async logoutAll(userId: string) {
    // Delete all refresh tokens for user
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });
  },
};
