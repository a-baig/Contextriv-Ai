import mongoose from "mongoose";
import type {
  AccountDocument,
  SessionDocument,
  UserDocument,
  VerificationDocument,
} from "../../Types/auth_types.js";

const { Schema, model } = mongoose;

const UserSchema = new Schema<UserDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      primaryKey: true,
    },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, required: true, default: false },
    avatar: { type: String, default: null },
    openRouterKey: { type: String, default: null },
  },
  {
    collection: "user",
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const SessionSchema = new Schema<SessionDocument>(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
  },
  {
    collection: "session",
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const AccountSchema = new Schema<AccountDocument>(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: mongoose.Types.ObjectId, required: true, index: true },
    accountId: { type: String, required: true },
    providerId: { type: String, required: true },
    accessToken: { type: String, default: null },
    refreshToken: { type: String, default: null },
    accessTokenExpiresAt: { type: Date, default: null },
    refreshTokenExpiresAt: { type: Date, default: null },
    scope: { type: String, default: null },
    idToken: { type: String, default: null },
    password: { type: String, default: null },
  },
  {
    collection: "account",
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);
AccountSchema.index({ providerId: 1, accountId: 1 }, { unique: true });

const VerificationSchema = new Schema<VerificationDocument>(
  {
    id: { type: String, required: true, unique: true },
    identifier: { type: String, required: true },
    value: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  {
    collection: "verification",
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);
VerificationSchema.index({ identifier: 1 });

export const User =
  mongoose.models.User || model<UserDocument>("User", UserSchema);
export const Session =
  mongoose.models.Session || model<SessionDocument>("Session", SessionSchema);
export const Account =
  mongoose.models.Account || model<AccountDocument>("Account", AccountSchema);
export const Verification =
  mongoose.models.Verification ||
  model<VerificationDocument>("Verification", VerificationSchema);
