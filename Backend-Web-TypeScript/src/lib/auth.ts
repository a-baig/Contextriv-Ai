import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import clientPromise from "./mongodb_client.js";


const MONGODB_CLIENT = await clientPromise;

export const auth = betterAuth({
  trustedOrigins: ["http://localhost:5173"],
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  database: mongodbAdapter(MONGODB_CLIENT.db(process.env.DB_NAME)),
});
