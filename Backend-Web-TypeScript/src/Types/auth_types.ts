import { Document, Types } from "mongoose";

// --- Base Interfaces (Plain Objects) ---
// These are safe to send to the frontend/client
export interface IUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  avatar: string | null;
  openRouterKey?: string; 
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAccount {
  id: string;
  userId: Types.ObjectId; 
  accountId: string;
  providerId: string;
  accessToken: string | null;
  refreshToken: string | null;
  accessTokenExpiresAt: Date | null;
  refreshTokenExpiresAt: Date | null;
  scope: string | null;
  idToken: string | null;
  password: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IVerification {
  id: string;
  identifier: string;
  value: string;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// --- Mongoose Document Types ---
// Use these in your backend logic when you need .save(), .populate(), etc.
export type UserDocument = IUser & Document;
export type SessionDocument = ISession & Document;
export type AccountDocument = IAccount & Document;
export type VerificationDocument = IVerification & Document;
