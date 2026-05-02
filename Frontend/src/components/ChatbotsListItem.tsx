import { BsThreeDots } from "react-icons/bs";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { ROUTES } from "@/utils/routes";

import { useUpdateChatbot, useDeleteChatbot } from "@/hooks/useChatbotMutations"; 

const ChatbotsListItem = ({
  chatbotId,
  name = "Chatbot Name",
  description = "Description",
  isActive = false,
}) => {
  const { mutate: updateChatbot } = useUpdateChatbot();
  
  const { mutate: deleteChatbot, isPending: isDeleting } = useDeleteChatbot();

  const handleMakeActive = (e) => {
    e.preventDefault(); 
    e.stopPropagation();

    const formData = new FormData();
    formData.append("isActive", (!isActive).toString()); 
    updateChatbot({ chatbotId, formData });
  };

  const handleCopyEmbedLink = (e) => {
    e.preventDefault(); 
    e.stopPropagation();

    const embedCode = `<script src="http://localhost:3001/api/embed/${chatbotId}" defer></script>`;
    
    navigator.clipboard.writeText(embedCode);
    toast.success("Embed script copied to clipboard!");
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      deleteChatbot(chatbotId);
    }
  };

  return (
    <Link
      to={ROUTES.singleChatbot?.replace(":chatbotId", chatbotId) || `/chatbots/${chatbotId}`}
      className={`group flex items-start rounded-md border border-black/5 bg-black/5 px-4 py-3 no-underline transition-all hover:bg-black/10 dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/10 ${
        isDeleting ? "opacity-50 pointer-events-none" : "" 
      }`}
    >
      <div className="flex flex-col">
        <p className="mb-0.5 font-semibold text-black dark:text-white">
          {name}
        </p>
        <p className="max-w-[400px] truncate text-sm font-normal text-black/60 dark:text-white/60">
          {description}
        </p>
      </div>

      <div className="ml-auto flex flex-col items-end gap-1">
        <div
          className={`relative mr-2 text-sm font-medium after:absolute after:top-1.5 after:-left-3.5 after:h-[8px] after:w-[8px] after:rounded-full ${
            isActive 
              ? "text-green-600 after:bg-green-500 dark:text-green-400" 
              : "text-red-600 after:bg-red-500 dark:text-red-400"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            asChild
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <button 
              className="rounded-full p-1.5 text-black/50 transition-colors hover:bg-black/10 hover:text-black dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white"
              disabled={isDeleting}
            >
              <BsThreeDots size={18} />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={4}
            className="w-44 rounded-md border-black/10 bg-white text-black shadow-lg dark:border-white/10 dark:bg-zinc-900 dark:text-white"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <DropdownMenuItem onClick={handleMakeActive} className="cursor-pointer">
              {isActive ? "Make Inactive" : "Make Active"}
            </DropdownMenuItem>
            
            
            <DropdownMenuItem onClick={handleCopyEmbedLink} className="cursor-pointer">
              Copy Embed Script
            </DropdownMenuItem>
            
            <DropdownMenuItem
              onClick={handleDelete}
              disabled={isDeleting}
              className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-950"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Link>
  );
};

export default ChatbotsListItem;