import { z } from "zod";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const UpdateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .optional()
    .openapi({ example: "John Updated" }),
  email: z
    .string()
    .email("Invalid email format")
    .optional()
    .openapi({ example: "john.updated@example.com" }),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

// Swagger registration
export const registerUserDocs = (registry: OpenAPIRegistry) => {
  registry.registerPath({
    method: "get",
    path: "/users/me",
    tags: ["Users"],
    summary: "Get current user profile",
    security: [{ BearerAuth: [] }],
    responses: {
      200: { description: "Profile retrieved successfully" },
      401: { description: "Unauthorized" },
    },
  });

  registry.registerPath({
    method: "put",
    path: "/users/me",
    tags: ["Users"],
    summary: "Update current user profile",
    security: [{ BearerAuth: [] }],
    request: {
      body: {
        content: { "application/json": { schema: UpdateProfileSchema } },
      },
    },
    responses: {
      200: { description: "Profile updated successfully" },
      401: { description: "Unauthorized" },
      422: { description: "Validation failed" },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/users",
    tags: ["Users"],
    summary: "List all users",
    security: [{ BearerAuth: [] }],
    responses: {
      200: { description: "Users retrieved successfully" },
      401: { description: "Unauthorized" },
    },
  });
};
