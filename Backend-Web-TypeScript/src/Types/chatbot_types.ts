import { Document, Types } from "mongoose";

interface ILLMConfig {
  model: string;
  provider: string;
  systemPrompt: string;
  temperature: number;
}

interface IRAGConfig {
  embeddingModel: string;
  vectorStoreId: string;
  vectorCollectionName: string;
  retrievalCount: number;
}

export interface IFile {
  userId: string;
  chatbotId: Types.ObjectId;
  name: string;
  url?: string;
  type: string;
  size: number;
  uploadedAt?: Date;
}

export interface IChatbot {
  userId: string;
  name: string;
  description: string;
  isActive: boolean;
  accessUrls: string[];
  createdAt: Date;
  updatedAt: Date;

  llmConfig: ILLMConfig;
  ragConfig: IRAGConfig;
}

export type ChatbotDocument = IChatbot & Document;
export type FileDocument = IFile & Document;
