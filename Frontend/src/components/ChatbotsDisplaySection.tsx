import { useState, lazy, Suspense } from "react";

const ChatbotsTab = lazy(() => import("./ChatbotsTab"));

const ChatbotsDisplaySection = () => {
  const [activeTab, setActiveTab] = useState(0);

  const TabSkeleton = (
    <div className="mt-4 flex flex-col gap-3">
      <div className="relative mr-0 ml-auto h-10 w-60 animate-pulse rounded-md bg-black/10 dark:bg-white/10" />

      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-16 w-full animate-pulse rounded-md bg-black/10 dark:bg-white/10"
        />
      ))}
    </div>
  );

  return (
    <section className="mt-6 flex flex-col">
      <div className="flex items-center gap-8 border-b border-black/10 dark:border-white/10 pb-2">
        {["Chatbots"].map((item, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={`relative px-2 pb-2 font-medium transition-all
              /* The animated underline */
              after:absolute after:-bottom-[9px] after:left-0 after:h-[2px] after:w-full 
              after:transition-all after:duration-300
              ${
                activeTab === index
                  ? "text-black dark:text-white after:bg-black dark:after:bg-white after:opacity-100"
                  : "text-black/60 dark:text-white/60 after:bg-black dark:after:bg-white after:opacity-0 hover:text-black hover:dark:text-white hover:after:opacity-50"
              }
            `}
          >
            {item}
          </button>
        ))}
      </div>

      <Suspense fallback={TabSkeleton}>
        {activeTab === 0 && <ChatbotsTab />}
      </Suspense>
    </section>
  );
};

export default ChatbotsDisplaySection;
