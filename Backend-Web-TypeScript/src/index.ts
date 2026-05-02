/**
 * @fileoverview Main entry point for the Node.js API Gateway.
 * * Primary architectural responsibilities:
 * 1. Database Management: Handles direct database transactions, user sessions, and CRUD operations.
 * 2. AI Service Proxy: routes traffic between frontend clients (dashboard/widgets) and the isolated Python FastAPI AI engine.
 */

// TODO (Phase V2): Implement a configuration loader (e.g., dotenv-safe or zod)
// to validate environment variables at startup instead of manual checks.
import "./config/env.js";

import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./lib/auth.js";
import EmbedRouter from "./routes/embed_routes.js";
import ChatbotRouter from "./routes/chatbot_routes.js";
import handle_database_connection from "./database/connect_db.js";

/**
 * Initializes the database connection, configures Express middleware,
 * sets up strict CORS policies per route, and binds the server to the port.
 */
const start_server = async () => {
  await handle_database_connection();

  const app = express();
  const PORT = process.env.NODE_SERVER_PORT;
  if (!PORT) {
    throw new Error(
      "NODE_SERVER_PORT is not defined in the environment variables",
    );
  }

  const FRONTEND_DASHBOARD_ORIGIN = process.env.FRONTEND_DASHBOARD_ORIGIN;
  if (!FRONTEND_DASHBOARD_ORIGIN) {
    throw new Error(
      "FRONTEND_DASHBOARD_ORIGIN is not defined in the environment variables",
    );
  }

  // --- Health Check ---
  app.get("/health", (req, res) => {
    res.send("Backend Web Server is running.");
  });

  // --- Authentication Layer ---
  // CRITICAL: This route MUST be defined before express.json().
  // better-auth requires the raw Node request stream; parsing it to JSON beforehand will break authentication.
  app.all(
    "/api/auth/{*any}",
    cors({
      // TODO: Replace localhost hardcode with FRONTEND_DASHBOARD_ORIGIN environment variable
      origin: "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE"],
    }),
    toNodeHandler(auth),
  );

  // --- Global Middleware ---
  // Safe to parse JSON now that the raw-stream auth routes have been handled.
  app.use(express.json());

  // --- Dashboard API Routes (Protected) ---
  // Restricted to the authenticated admin dashboard. Requires specific origins and credentials.
  app.use(
    "/api/chatbots",
    cors({
      origin: FRONTEND_DASHBOARD_ORIGIN,
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE"],
    }),
    ChatbotRouter,
  );
  

  // --- Embed Widget API Routes (Public) ---
  // Wildcard CORS enabled. Allows embedded widgets to communicate from client websites 
  // without requiring authentication or credential sharing.
  app.use(
    "/api/embed",
    cors({
      origin: true,
      credentials: false,
      methods: ["GET", "POST"],
    }),
    EmbedRouter,
  );
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

start_server();
