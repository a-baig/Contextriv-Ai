import mongoose, { Schema, model } from "mongoose";
import type { ChatbotDocument } from "../../Types/chatbot_types.js";

const ChatbotSchema = new Schema<ChatbotDocument>(
  {
    userId: {
      type: String,
      ref: "User",
      required: true,
    },

    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    isActive: { type: Boolean, default: false },
    accessUrls: {
      type: [String],
      default: [],
      validate: {
        validator: (urls: string[]) =>
          urls.every((url) => /^https?:\/\/.+/.test(url)), // fixed: validates each url not whole array
        message:
          "One or more URLs are invalid. Must start with http:// or https://",
      },
    },

    llmConfig: {
      model: { type: String, default: "gemma-4-26b-a4b-it" },
      provider: { type: String, default: "gemini" }, 
      systemPrompt: { type: String, default: "You are a helpful assistant." },
      temperature: { type: Number, default: 0.7, min: 0, max: 2 },
    },

    ragConfig: {
      embeddingModel: { type: String, default: "all-MiniLM-L6-v2" },
      vectorStoreId: { type: String, default: "" },
      vectorCollectionName: { type: String, default: "" },
      retrievalCount: { type: Number, default: 5, min: 1, max: 20 },
    },
  },
  { timestamps: true },
);

const Chatbot =
  mongoose.models.Chatbot as mongoose.Model<ChatbotDocument> || model<ChatbotDocument>("Chatbot", ChatbotSchema);
export default Chatbot;
