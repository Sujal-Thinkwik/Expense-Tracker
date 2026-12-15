import "reflect-metadata";

import cors from "cors";
import dotenv from "dotenv";
import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";

import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";

import { initializeDataSource } from "./config/data-source.js";
import { testConnection } from "./config/database.js";
import { buildOpenApiSpec } from "./docs/openapi.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import userRoutes from "./routes/user.routes.js";
import budgetRoutes from "./routes/budget.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import { errorResponse } from "./utils/apiResponse.js";

dotenv.config();

const app: Express = express();
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  handler: (_req, res) => {
    res
      .status(429)
      .json(
        errorResponse(
          "Too many requests from this IP, please try again later.",
          "TOO_MANY_REQUESTS",
        ),
      );
  },
});

const port = Number(process.env.PORT ?? 5000);
const baseUrl =
  process.env.ENV === "production"
    ? process.env.PROD_BASE_URL
    : (process.env.BASE_URL ?? `http://localhost:${port}`);

// const baseUrl = process.env.BASE_URL ?? `http://localhost:${port}`;
const version = process.env.URL_VERSION ?? "v1";

const apiPrefix = `/api/${version}`;

app.use(cors());

const openApiSpec = buildOpenApiSpec(`${baseUrl}${apiPrefix}`);
app.get("/api-docs.json", (_req: Request, res: Response) => {
  res.json(openApiSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Expense Tracker API",
    // Keep the token you paste into "Authorize" after a page reload.
    swaggerOptions: { persistAuthorization: true },
  }),
);

app.use(express.json());
app.use(rateLimiter);

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// API routes
app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/categories`, categoryRoutes);
app.use(`${apiPrefix}/transactions`, transactionRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/budgets`, budgetRoutes);
app.use(`${apiPrefix}/dashboard`, dashboardRoutes);

// Any unexpected error from a route ends up here and is returned as JSON.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res
    .status(500)
    .json(errorResponse("Something went wrong", "INTERNAL_SERVER_ERROR"));
});

const validateDatabaseConnection = async (): Promise<void> => {
  const dbConnected = await testConnection();

  if (!dbConnected) {
    throw new Error("Unable to connect to the database");
  }
};

// Database health check
app.get("/db-health", async (_req: Request, res: Response) => {
  try {
    await validateDatabaseConnection();
    res.json({ status: "ok" });
  } catch (_error) {
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

// Server initialization
const startServer = async (): Promise<void> => {
  try {
    await validateDatabaseConnection();
    await initializeDataSource();

    app.listen(port, () => {
      console.log(`Server running at ${baseUrl}`);
      console.log(`API endpoint: ${baseUrl}${apiPrefix}`);
      console.log(`API docs:     ${baseUrl}/api-docs`);
    });
  } catch (error) {
    console.error("Server initialization failed:", error);
    process.exit(1);
  }
};

void startServer();
