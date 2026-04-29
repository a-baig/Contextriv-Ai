import mongoose, { Schema, model } from "mongoose";
import type { FileDocument } from "../../Types/chatbot_types.js";

const FilesSchema = new Schema<FileDocument>({
  userId: {
    type: String,
    ref: "User",
    required: true,
  },
  chatbotId: {
    type: Schema.Types.ObjectId,
    ref: "Chatbot",
    required: true,
  },
  name: { type: String, required: true },
  url: { type: String, default:null},
  type: { type: String, default: "application/pdf" },
  size: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

const File = mongoose.models.File as mongoose.Model<FileDocument> || model<FileDocument>("File", FilesSchema);
export default File;
