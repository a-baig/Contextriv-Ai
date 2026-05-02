import { createAuthClient } from "better-auth/react";

const NODE_BACKEND_URL = import.meta.env.VITE_NODE_BACKEND_URL;

export const authClient = createAuthClient({
  baseURL: NODE_BACKEND_URL,
});
