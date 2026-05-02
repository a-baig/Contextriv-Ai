import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateChatbot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("http://localhost:3001/api/chatbots/create", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create chatbot");
      return data;
    },
    onSuccess: () => {
      toast.success("Chatbot created successfully!");
      queryClient.invalidateQueries({ queryKey: ["chatbots"] }); 
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateChatbot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatbotId, formData }: { chatbotId: string; formData: FormData }) => {
      const response = await fetch(`http://localhost:3001/api/chatbots/update/${chatbotId}`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to update chatbot");
      return data;
    },
    onSuccess: (_, variables) => {
      toast.success("Chatbot updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["chatbots"] });
      queryClient.invalidateQueries({ queryKey: ["chatbot", variables.chatbotId] });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteChatbot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (chatbotId: string) => {
      const response = await fetch(`http://localhost:3001/api/chatbots/${chatbotId}`, {
        method: "DELETE",
        credentials: "include", 
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete chatbot");
      return data;
    },
    onSuccess: () => {
      toast.success("Chatbot deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["chatbots"] });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};