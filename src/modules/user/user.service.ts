import { prisma } from "../../common/config/database";
import { NotFoundError, ConflictError } from "../../common/errors";
import { UpdateProfileInput } from "./user.validator";

// Response format (exclude password)
const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

export const userService = {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    // Check email uniqueness if email is being updated
    if (input.email) {
      const existing = await prisma.user.findFirst({
        where: {
          email: input.email,
          NOT: { id: userId },
        },
      });

      if (existing) {
        throw new ConflictError("Email already in use");
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: input,
      select: userSelect,
    });

    return user;
  },

  async listUsers() {
    return prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: "desc" },
    });
  },
};
