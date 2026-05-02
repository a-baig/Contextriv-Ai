import { z } from "zod";

const CREATE_CHATBOT_SCHEMA = z.object({
  name: z.string().min(1, "Chatbot name is required"),
  description: z.string().optional(),
  
  systemPrompt: z.string().optional(),
  model: z.string().optional(),
  provider: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.7),

  embeddingModel: z.string().optional(),
  retrievalCount: z.number().min(1).max(20).default(5),
  
  isActive: z.boolean().default(false),
  documents: z.any().optional(),
  
  accessUrls: z
    .array(z.string().url("Must be a valid URL"))
    .min(1, "At least one website URL is required"), 
});

const CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES = {
  name: "",
  description: "",
  systemPrompt: "You are a helpful assistant.",
  model: "gemma-4-26b-a4b-it",                 
  provider: "gemini",                          
  embeddingModel: "all-MiniLM-L6-v2",          
  retrievalCount: 5,
  temperature: 0.7,                            
  isActive: false,
  accessUrls: [""],
};

export type CreateChatbotFormValues = z.infer<typeof CREATE_CHATBOT_SCHEMA>;

export { CREATE_CHATBOT_SCHEMA, CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES };