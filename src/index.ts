import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./common/config/env";
import { prisma } from "./common/config/database";
import { httpLogger } from "./common/middlewares/logger";
import { errorHandler } from "./common/middlewares/error-handler";
import { setupRoutes } from "./routes";
import { setupSwagger } from "./common/swagger/setup";
import { logger } from "./common/middlewares/logger";

const app = express();

// Global middlewares
app.use(helmet());
app.use(cors({
  origin: env.ALLOWED_ORIGINS,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(httpLogger);

// Swagger
setupSwagger(app);

// Routes
setupRoutes(app);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
const start = async () => {
  try {
    await prisma.$connect();
    logger.info("Database connected");

    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`);
      logger.info(`Swagger: http://localhost:${env.PORT}/api-docs`);
    });
  } catch (error) {
    logger.error(error, "Failed to start server");
    process.exit(1);
  }
};

start();
