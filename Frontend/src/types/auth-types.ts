import type { LOGIN_SCHEMA, SIGNUP_SCHEMA } from "@/zodSchemas/auth-schema";
import type z from "zod";

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionData {
  id: string;
  userId: string;
  token: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  session: SessionData;
  user: User;
}

export type LoginValues = z.infer<typeof LOGIN_SCHEMA>;
export type SignupValues = z.infer<typeof SIGNUP_SCHEMA>;
