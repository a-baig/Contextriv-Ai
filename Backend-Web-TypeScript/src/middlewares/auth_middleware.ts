/**
 * @fileoverview Express middleware for route protection and session management.
 * Intercepts incoming requests, validates the session via better-auth, and
 * securely attaches the authenticated user's session data to the request object
 * for use in downstream controllers.
 */

import { auth } from "../lib/auth.js";
import type { Request, Response, NextFunction } from "express";

/**
 * Validates the user's session and injects better-auth session data into the request pipeline.
 * * @param req - The Express Request object.
 * @param res - The Express Response object.
 * @param next - The Express Next function to pass control to the next handler.
 * @returns A 401 Unauthorized response if invalid, otherwise passes control downward.
 */
const auth_middleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    console.log("[AUTH MIDDLEWARE CALLED]");
    const session = await auth.api.getSession({
      // better-auth expects standard Web API Headers, requiring this type assertion in Node
      headers: req.headers as unknown as Headers,
    });

    if (!session?.session.userId) {
      return res.status(401).json({ error: "Session does not exist" });
    }
    // Inject the validated session into the request so downstream controllers
    // can safely access req.session.userId
    req.session = session.session;
    next();
  } catch (error) {
    console.error("[AUTH MIDDLEWARE] Session verification failed => ", error);
    return res.status(401).json({ error: "Unauthorized" });
  }
};

export default auth_middleware;
