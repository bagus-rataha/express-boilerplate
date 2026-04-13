import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const RegisterSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .openapi({ example: "John Doe" }),
  email: z
    .string()
    .email("Invalid email format")
    .openapi({ example: "john@example.com" }),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .openapi({ example: "password123" }),
});

export const LoginSchema = z.object({
  email: z
    .string()
    .email("Invalid email format")
    .openapi({ example: "john@example.com" }),
  password: z
    .string()
    .min(1, "Password is required")
    .openapi({ example: "password123" }),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().optional().openapi({ example: "eyJhbGciOi..." }),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;

// Swagger registration
export const registerAuthDocs = (registry: OpenAPIRegistry) => {
  registry.registerPath({
    method: "post",
    path: "/auth/register",
    tags: ["Auth"],
    summary: "Register new user",
    request: {
      body: {
        content: { "application/json": { schema: RegisterSchema } },
      },
    },
    responses: {
      201: { description: "User registered successfully" },
      409: { description: "Email already exists" },
      422: { description: "Validation failed" },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/login",
    tags: ["Auth"],
    summary: "Login user",
    request: {
      body: {
        content: { "application/json": { schema: LoginSchema } },
      },
    },
    responses: {
      200: { description: "Login successful" },
      401: { description: "Invalid credentials" },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/refresh",
    tags: ["Auth"],
    summary: "Refresh access token",
    request: {
      body: {
        content: { "application/json": { schema: RefreshTokenSchema } },
      },
    },
    responses: {
      200: { description: "Token refreshed successfully" },
      401: { description: "Invalid refresh token" },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/logout",
    tags: ["Auth"],
    summary: "Logout user",
    security: [{ BearerAuth: [] }],
    responses: {
      200: { description: "Logged out successfully" },
    },
  });
};
