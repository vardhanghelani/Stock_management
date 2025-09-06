import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { connectDatabase } from "./config/database";

// Import route handlers
import { productRoutes } from "./routes/products";
import { categoryRoutes } from "./routes/categories";
import { supplierRoutes } from "./routes/suppliers";
import { purchaseRoutes } from "./routes/purchases";
import { saleRoutes } from "./routes/sales";
import { stockAdjustmentRoutes } from "./routes/stockAdjustments";
import { settingsRoutes } from "./routes/settings";
import { userRoutes } from "./routes/users";
import { dashboardRoutes } from "./routes/dashboard";
import { seedRoutes } from "./routes/seed";

export async function createServer() {
  // Connect to MongoDB
  await connectDatabase();

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // API Routes
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/suppliers", supplierRoutes);
  app.use("/api/purchases", purchaseRoutes);
  app.use("/api/sales", saleRoutes);
  app.use("/api/stock-adjustments", stockAdjustmentRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/seed", seedRoutes);

  return app;
}
