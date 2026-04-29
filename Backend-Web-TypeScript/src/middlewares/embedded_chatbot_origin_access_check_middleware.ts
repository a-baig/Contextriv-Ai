import type { Request, Response, NextFunction } from "express";
import Chatbot from "../database/schemas/chatbot_schema.js";
import { HttpStatusCode } from "axios";

/** This middleware uses the chatbot ID and request origin from Request header to confirm
 * if the origin requesting access to the widget code using the given chatbot ID is listed in the
 * allowed origin list `accessURLs` of the chatbot or not.
 */
export default async function check_origin_access_middleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    console.log("[CHECK_ACCESS_ORIGIN MIDDLEWARE CALLED]");

    const { chatbotId } = req.params;

    if (!chatbotId) {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ message: "Chatbot ID is required" });
    }

    const rawOrigin = req.get("origin") ?? req.get("referer");

    if (!rawOrigin) {
      return res
        .status(HttpStatusCode.Forbidden)
        .json({ message: "Origin header is required" });
    }

    let normalizedOrigin: string;
    try {
      normalizedOrigin = new URL(rawOrigin).origin;
    } catch {
      return res
        .status(HttpStatusCode.Forbidden)
        .json({ message: "Invalid origin" });
    }

    // Using the Chatbot ID, fetch the chatbot properties
    const chatbot = await Chatbot.findById(chatbotId).select(
      "_id isActive accessUrls name",
    );
    if (!chatbot) {
      return res.status(HttpStatusCode.NotFound).json({
        message:
          "Chatbot not found. Likely the chatbot is not created or the Chatbot ID is invalid.",
      });
    }

    // Check if the chatbot is active or not. If the chatbot is in-active, there is no need to confirm the origin
    // as it will not be served in any way.
    if (!chatbot.isActive) {
      return res
        .status(HttpStatusCode.Forbidden)
        .json({ message: "Chatbot is inactive" });
    }

    const allowed = chatbot.accessUrls.some(
      (url) => new URL(url).origin === normalizedOrigin,
    );

    // If the origin is not in the allowed list, then gracefully reject handling this request.
    if (!allowed) {
      return res.status(HttpStatusCode.Forbidden).json({
        message:
          "Unauthorized origin. This chatbot is not allowed on this domain.",
      });
    }

    // If all the checks pass (chatbot is active and origin is also allowed) then attach the fetched chatbot to the request
    // and send it to next handler so that the next handler can access the chatbot properties without having to refetch.
    req.chatbot = chatbot;
    next();
  } catch (error) {
    console.error("[CHECK_ACCESS_ORIGIN ERROR]", error);
    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ message: "Internal server error" });
  }
}
