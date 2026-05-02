import { useQuery } from "@tanstack/react-query";

export const useChatbots = () => {
  return useQuery({
    queryKey: ["chatbots"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3001/api/chatbots/all", {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch chatbots");
      }

      const data = await response.json();
      return {
        allChatbots: data.allChatbots || [],
        activeChatbots: data.activeChatbots || [],
        inactiveChatbots: data.inactiveChatbots || [],
      };
    },
  });
};

export const useChatbot = (chatbotId: string | undefined) => {
  return useQuery({
    queryKey: ["chatbot", chatbotId],
    queryFn: async () => {
      const response = await fetch(`http://localhost:3001/api/chatbots/${chatbotId}`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch chatbot data");
      }
      return response.json();
    },
    enabled: !!chatbotId, 
  });
};