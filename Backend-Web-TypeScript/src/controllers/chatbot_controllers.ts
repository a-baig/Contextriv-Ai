import type { Request, Response } from "express";
import axios, { HttpStatusCode } from "axios";
import FormData from "form-data";

import Chatbot from "../database/schemas/chatbot_schema.js";
import File from "../database/schemas/files_schema.js";
import type {
  ChatbotDocument,
  IChatbot,
  IFile,
} from "../Types/chatbot_types.js";
import { API_ENDPOINTS } from "../utils/api_endpoints.js";

const AI_BACKEND_URL = process.env.AI_BACKEND_URL;
if (!AI_BACKEND_URL) {
  throw new Error("AI_BACKEND_URL is not defined in environment variables");
}

/**
 Creates a chatbot and ingests its documents into the vector store.
 
 */
export const handle_create_chatbot = async (req: Request, res: Response) => {
  let chatbotId: string | null = null;

  try {
    const userId = req.session!.userId;
    const {
      name,
      description,
      systemPrompt,
      // TODO: add model checks and confirm if the model and provider is one of our used or not and fail early if required.
      model,
      provider,
      temperature,
      embeddingModel,
      retrievalCount,
      accessUrls,
    } = req.body;

    if (!name || name.trim() === "") {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ error: "Chatbot name is required" });
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ error: "At least one document is required" });
    }
    if (!accessUrls || accessUrls.length === 0) {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ error: "At least one allowed access URL is required." });
    }

    // Save the chatbot first so we have an _id to pass to the AI service.
    // vectorStoreId/vectorCollectionName are filled in after Python responds.
    const chatbot: ChatbotDocument = await Chatbot.create({
      userId,
      name: name.trim(),
      description: description?.trim() || "",
      llmConfig: {
        model: model || "gemma-4-26b-a4b-it",
        provider: provider || "gemini",
        systemPrompt: systemPrompt || "You are a helpful assistant.",
        temperature: temperature
          ? Math.min(2, Math.max(0, parseFloat(temperature)))
          : 0.5,
      },
      ragConfig: {
        // TODO: Confirm if the embedding model is one of allowed or not
        embeddingModel: embeddingModel || "all-MiniLM-L6-v2",
        retrievalCount: retrievalCount
          ? Math.min(20, Math.max(1, parseInt(retrievalCount)))
          : 5,
        vectorStoreId: "",
        vectorCollectionName: "",
      },
      isActive: false,
      accessUrls: accessUrls ? JSON.parse(accessUrls) : [],
    });

    chatbotId = chatbot._id.toString();

    // Reconstruct Multer memory buffers into a FormData stream for Axios
    const formData = new FormData();
    for (const file of files) {
      formData.append("documents", file.buffer, {
        filename: file.originalname,
        // TODO: add mimetype checking in this server also to avoid sending request to the python server if the mimetype is not allowed.
        contentType: file.mimetype,
      });
    }
    if (embeddingModel) {
      formData.append("embedding_model", chatbot.ragConfig.embeddingModel);
    }

    const aiResponse = await axios.post(
      API_ENDPOINTS.create_chatbot_vector_collection(chatbotId),
      formData,
      { headers: formData.getHeaders() },
    );

    const { collection_name, report } = aiResponse.data;

    // ChromaDB uses the collection name as its ID, so we store it in both fields
    chatbot.ragConfig.vectorCollectionName = collection_name;
    chatbot.ragConfig.vectorStoreId = collection_name;
    await chatbot.save();

    const successfulFilenames = report.processed.map((p: any) => p.filename);
    const successfulFiles = files.filter((f) =>
      successfulFilenames.includes(f.originalname),
    );

    if (successfulFiles.length > 0) {
      const fileDocs: IFile[] = successfulFiles.map((file) => ({
        userId: userId,
        chatbotId: chatbot._id,
        name: file.originalname,
        type: file.mimetype,
        size: file.size,
      }));
      await File.create(fileDocs);
    }

    // Return the report so the UI can show which files were skipped/failed
    return res.status(HttpStatusCode.Created).json({
      message: "Chatbot created successfully",
      chatbotId: chatbot._id,
      report: report,
    });
  } catch (error: unknown) {
    // If the AI service failed, delete the MongoDB record so an unusable
    // chatbot doesn't appear on the user's dashboard
    if (chatbotId) {
      await Chatbot.deleteOne({ _id: chatbotId }).catch(() => null);
    }

    console.error("[CREATE CHATBOT ERROR]", error);

    if (axios.isAxiosError(error)) {
      const status = error.response?.status || HttpStatusCode.BadGateway;
      return res.status(status).json({
        error: "AI backend error",
        details: error.response?.data || error.message,
      });
    }

    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "Internal server error" });
  }
};

/**
 Returns a summary of all chatbots for the user's dashboard.
 */
export const handle_get_all_chatbots_of_user = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.session!.userId;

    const chatbots = await Chatbot.find({ userId })
      .select("-rag_config -llm_config") // these aren't needed for the list view
      .sort({ createdAt: -1 });

    const chatbotIds = chatbots.map((c) => c._id);
    const fileCounts = await File.aggregate([
      { $match: { chatbotId: { $in: chatbotIds } } },
      { $group: { _id: "$chatbotId", count: { $sum: 1 } } },
    ]);

    const fileCountMap = new Map(
      fileCounts.map(({ _id, count }) => [_id.toString(), count as number]),
    );

    const allChatbots = chatbots.map((c) => ({
      _id: c._id,
      name: c.name,
      description: c.description,
      isActive: c.isActive,
      documentsCount: fileCountMap.get(c._id.toString()) ?? 0,
      accessUrlCount: c.accessUrls?.length ?? 0,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    return res.status(HttpStatusCode.Ok).json({
      allChatbots,
      activeChatbots: allChatbots.filter((c) => c.isActive),
      inactiveChatbots: allChatbots.filter((c) => !c.isActive),
    });
  } catch (error) {
    console.error("[GET CHATBOTS ERROR]", error);
    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "Internal server error" });
  }
};

/**
 * Returns the full config and file list for a single chatbot.
 */
export const handle_get_chatbot_by_id = async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId;
    const { id } = req.params;

    const chatbot = await Chatbot.findOne({ _id: id, userId });
    if (!chatbot) {
      return res
        .status(HttpStatusCode.NotFound)
        .json({ error: "Chatbot not found" });
    }

    // Files are stored in a separate collection to keep the chatbot document small
    const files = await File.find({ chatbotId: id }).select(
      "name type size url uploadedAt",
    );

    return res.status(HttpStatusCode.Ok).json({
      _id: chatbot._id,
      name: chatbot.name,
      description: chatbot.description,
      isActive: chatbot.isActive,
      accessUrls: chatbot.accessUrls,
      llmConfig: chatbot.llmConfig,
      ragConfig: chatbot.ragConfig,
      files,
      createdAt: chatbot.createdAt,
      updatedAt: chatbot.updatedAt,
    });
  } catch (error) {
    console.error("[GET SINGLE CHATBOT ERROR]", error);
    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "Internal server error" });
  }
};

/**
 * Updates a chatbot's config and optionally ingests new documents.
 */
export const handle_update_chatbot = async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId;
    const { id } = req.params;

    const chatbot = await Chatbot.findOne({ _id: id, userId });
    if (!chatbot) {
      return res
        .status(HttpStatusCode.NotFound)
        .json({ error: "Chatbot not found" });
    }

    const {
      name,
      description,
      systemPrompt,
      model,
      provider,
      temperature,
      embeddingModel,
      retrievalCount,
      isActive,
      accessUrls,
    } = req.body;

    if (name?.trim()) chatbot.name = name.trim();
    if (description !== undefined) chatbot.description = description.trim();

    // TODO: While updating model and provider here, confirm if the model matches the provider or not and fail early if required.
    if (model !== undefined) chatbot.llmConfig.model = model;
    if (provider !== undefined) chatbot.llmConfig.provider = provider;
    if (systemPrompt !== undefined)
      chatbot.llmConfig.systemPrompt = systemPrompt.trim();

    // clamp to valid API range
    if (temperature !== undefined)
      chatbot.llmConfig.temperature = Math.min(
        2,
        Math.max(0, parseFloat(temperature)),
      );

    // NOTE: Embedding Model should be kept same to maintain same vector dimensions in the collection.
    if (
      embeddingModel !== undefined &&
      embeddingModel !== chatbot.ragConfig.embeddingModel
    ) {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ error: "Embdeeing model can not be changed" });
    }

    // clamp to avoid blowing the context window
    if (retrievalCount !== undefined)
      chatbot.ragConfig.retrievalCount = Math.min(
        20,
        Math.max(1, parseInt(retrievalCount)),
      );

    if (isActive !== undefined)
      chatbot.isActive = isActive === "true" || isActive === true;
    if (accessUrls !== undefined)
      chatbot.accessUrls = Array.isArray(accessUrls)
        ? accessUrls
        : JSON.parse(accessUrls || "[]");

    // TODO: Confirm if the file with the same name exists in the database before or not to avoid uploading an existing file.
    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const formData = new FormData();
      for (const file of files) {
        formData.append("documents", file.buffer, {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      }
      formData.append("embedding_model", chatbot.ragConfig.embeddingModel);

      try {
        await axios.post(
          API_ENDPOINTS.update_chatbot_vector_collection(
            chatbot._id.toString(),
          ),
          formData,
          {
            headers: formData.getHeaders(),
          },
        );
      } catch (vectorError) {
        console.error("[VECTOR DB UPDATE ERROR]", vectorError);
        return res
          .status(HttpStatusCode.BadGateway)
          .json({ error: "Failed to update vector database" });
      }

      const fileDocs = files.map((file) => ({
        userId,
        chatbotId: chatbot._id,
        name: file.originalname,
        type: file.mimetype,
        size: file.size,
      }));
      await File.create(fileDocs);
    }

    await chatbot.save();

    return res.status(HttpStatusCode.Ok).json({
      message: "Chatbot updated successfully",
      chatbotId: chatbot._id,
    });
  } catch (error) {
    console.error("[UPDATE CHATBOT ERROR]", error);
    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "Internal server error" });
  }
};

/**
 * Deletes a chatbot and its associated files from MongoDB and the vector store.
 * Vector DB deletion is best-effort — if the AI service is down, the MongoDB
 * record is still removed. Orphaned collections can be swept up later if needed.
 */
export const handle_delete_chatbot = async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId;
    const { id } = req.params;

    const chatbot = await Chatbot.findOne({ _id: id, userId });
    if (!chatbot) {
      return res
        .status(HttpStatusCode.NotFound)
        .json({ error: "Chatbot not found" });
    }

    await File.deleteMany({ chatbotId: id });

    try {
      await axios.delete(
        API_ENDPOINTS.delete_chatbot_vector_collection(chatbot.ragConfig.vectorCollectionName),
      );
    } catch (error) {
      // don't block deletion if the vector DB is unreachable
      console.warn(
        "[VECTOR DB DELETE WARNING] Could not delete collection:",
        error,
      );
    }

    await Chatbot.deleteOne({ _id: id });

    return res
      .status(HttpStatusCode.Ok)
      .json({ message: "Chatbot deleted successfully" });
  } catch (error) {
    console.error("[DELETE CHATBOT ERROR]", error);
    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "Internal server error" });
  }
};
