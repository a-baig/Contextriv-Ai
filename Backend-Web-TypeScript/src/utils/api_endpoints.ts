const AI_BACKEND_URL = process.env.AI_BACKEND_URL; //It should be something like "http://localhost:8000" or the production URL of the AI service.
if (!AI_BACKEND_URL) {
  throw new Error("AI_BACKEND_URL is not defined in environment variables");
}

export const API_ENDPOINTS = {
  /**Send a POST request on this returned enpoint to create a collection. */
  create_chatbot_vector_collection: (chatbotId: string) => {
    return `${AI_BACKEND_URL}/api/v1/chatbots/${chatbotId}`;
  },

  /**Send a POST request on this returned enpoint to update a collection. */
  update_chatbot_vector_collection: (chatbotId: string) => {
    return `${AI_BACKEND_URL}/api/v1/chatbots/${chatbotId}`;
  },

  /**Send a DELETE request on this returned enpoint to delete a collection. */
  delete_chatbot_vector_collection: (vectorCollectionName: string) => {
    return `${AI_BACKEND_URL}/api/v1/chatbots/${vectorCollectionName}`;
  },

  /**Send a POST request on this returned enpoint to chat with models using RAG. */
  send_rag_chat_request: (chatbotId: string) => {
    return `${AI_BACKEND_URL}/api/v1/chatbots/${chatbotId}/chat`;
  },
};
