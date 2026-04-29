import express, { Router } from "express";
import type { Request, Response } from "express";

import {
  handle_chat_from_embed_widget,
  handle_get_chatbot_embed_script,
} from "../controllers/embed_controllers.js";
import check_origin_access_middleware from "../middlewares/embedded_chatbot_origin_access_check_middleware.js";

const EmbedRouter: Router = express.Router();


EmbedRouter.get("/:chatbotId", check_origin_access_middleware, (req, res) =>
  handle_get_chatbot_embed_script(req, res),
);

EmbedRouter.post("/chat/:chatbotId", (req, res) =>
  handle_chat_from_embed_widget(req, res),
);

export default EmbedRouter;
