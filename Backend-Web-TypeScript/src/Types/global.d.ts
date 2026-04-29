import { MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  namespace Express {
    interface Request {
      session?: {
        userId: string;
        id: string;
        expiresAt: Date;
      };
      chatbot?: ChatbotDocument;
    }
  }
}
