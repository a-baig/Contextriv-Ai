import { useState, useMemo } from "react";
import { FaSearch } from "react-icons/fa";
import { debounce } from "lodash";

import { useChatbots } from "@/hooks/useChatbots"; 
import ChatbotsListItem from "./ChatbotsListItem";

const ChatbotsTab = () => {
  const { data } = useChatbots(); 
  
  const allChatbots = data?.allChatbots || [];

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");


  const debouncedSetSearch = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedSearch(value);
      }, 300),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    debouncedSetSearch(e.target.value);
  };

  const filteredChatbots = allChatbots.filter((c) =>
    c.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  return (
    <div className="mt-4 flex h-full flex-col">
      <div className="relative mr-0 ml-auto w-fit">
        <input
          type="text"
          placeholder="Search Chatbots"
          className="w-60 rounded-md border border-black/10 bg-black/5 px-3 py-2 text-black placeholder:text-black/40 outline-none focus:border-black/30 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:border-white/30 transition-colors"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        <FaSearch className="pointer-events-none absolute top-[50%] right-3 -translate-y-[50%] text-black/40 dark:text-white/40" />
      </div>

      <div className="mt-4 flex w-full flex-col gap-3">
        {filteredChatbots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-black/50 dark:text-white/50">
            <p>No chatbots found.</p>
          </div>
        ) : (
          filteredChatbots.map((chatbot) => (
            <ChatbotsListItem
              key={chatbot._id}
              chatbotId={chatbot._id}
              name={chatbot.name}
              description={chatbot.description}
              isActive={chatbot.isActive}
              createdAt={chatbot.createdAt}
              updatedAt={chatbot.updatedAt}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ChatbotsTab;