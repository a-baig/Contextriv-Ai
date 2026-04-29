/**
 * @fileoverview Express router for Chatbot CRUD operations.
 * Enforces session authentication, handles multipart/form-data for document ingestion,
 * and routes validated requests to the corresponding controllers.
 */

import express, { Router } from "express";
import { uploadDocuments } from "../middlewares/upload_middleware.js";
import auth_middleware from "../middlewares/auth_middleware.js";
import {
  handle_create_chatbot,
  handle_delete_chatbot,
  handle_get_all_chatbots_of_user,
  handle_get_chatbot_by_id,
  handle_update_chatbot,
} from "../controllers/chatbot_controllers.js";

const ChatbotRouter: Router = express.Router();

// --- Chatbot Lifecycle Routes ---
// Note: All routes in this module are strictly protected by auth_middleware.

/**
 * POST /create
 * Initializes a new chatbot and ingests its knowledge base.
 * Intercepts multipart form data to process up to 10 document uploads in a single request.
 */
ChatbotRouter.post(
  "/create",
  auth_middleware,
  uploadDocuments.array("documents", 10),
  handle_create_chatbot,
);

/**
 * GET /all
 * Retrieves a lightweight list of all chatbots owned by the authenticated user.
 */
ChatbotRouter.get("/all", auth_middleware, handle_get_all_chatbots_of_user);

/**
 * GET /:id
 * Retrieves the full configuration and metadata for a specific chatbot.
 */
ChatbotRouter.get("/:id", auth_middleware, handle_get_chatbot_by_id);

/**
 * POST /update/:id
 * Modifies an existing chatbot's configuration and appends new knowledge base documents.
 * Limited to 10 concurrent file uploads per request.
 */
ChatbotRouter.patch(
  "/update/:id",
  auth_middleware,
  uploadDocuments.array("documents", 10),
  handle_update_chatbot,
);

/**
 * DELETE /:id
 * Permanently removes a chatbot, its associated documents, and its vector database collection.
 */
ChatbotRouter.delete("/:id", auth_middleware, handle_delete_chatbot);

export default ChatbotRouter;
