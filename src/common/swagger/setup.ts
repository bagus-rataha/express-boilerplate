import { Express } from "express";
import swaggerUi from "swagger-ui-express";
import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from "@asteasolutions/zod-to-openapi";
import { registerAuthDocs } from "../../modules/auth/auth.validator";
import { registerUserDocs } from "../../modules/user/user.validator";

export const registry = new OpenAPIRegistry();

// Register security scheme
registry.registerComponent("securitySchemes", "BearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});

export const setupSwagger = (app: Express) => {
  // Register module docs
  registerAuthDocs(registry);
  registerUserDocs(registry);

  const generator = new OpenApiGeneratorV3(registry.definitions);
  const document = generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "Express API Boilerplate",
      version: "1.0.0",
      description: "REST API with Express, Prisma, JWT, Zod",
    },
    servers: [{ url: "/api" }],
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document));
};
