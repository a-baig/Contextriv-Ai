import { Link } from "react-router-dom";
import { ROUTES } from "@/utils/routes";
import { useChatbots } from "@/hooks/useChatbots";
import OverviewCard from "@/components/OverviewCard";
import ChatbotsDisplaySection from "@/components/ChatbotsDisplaySection";

const Dashboard = () => {
  const { data, isLoading, isError } = useChatbots();

  if (isLoading) {
    return (
      <div className="flex justify-center p-10">Loading your chatbots...</div>
    );
  }

  if (isError) {
    return (
      <div className="text-red-500 p-10">Failed to load dashboard data.</div>
    );
  }

  const allChatbots = data?.allChatbots || [];
  const activeChatbots = data?.activeChatbots || [];

  return (
    <div className="px-10 py-4">
      <div className="flex items-center justify-between ">
        <div>
          <h2 className="mb-1 text-2xl font-bold dark:text-white">Overview</h2>
          <p className="text-sm font-normal text-black/70 dark:text-white/80">
            All active and inactive chatbots in one place
          </p>
        </div>
        <Link
          to={ROUTES.createChatbot}
          className="border border-black/20 dark:border-white/20 bg-transparent px-4 py-2 text-sm font-medium no-underline transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black rounded-md"
        >
          Create New Chatbot
        </Link>
      </div>

      <div className="mt-4 grid w-full grid-cols-1 md:grid-cols-3 gap-4 border border-black/10 dark:border-white/30 p-4 rounded-lg">
        <OverviewCard
          title="Total Chatbots"
          description={allChatbots.length.toString()}
        />
        <OverviewCard
          title="Active Chatbots"
          description={activeChatbots.length.toString()}
        />
        <OverviewCard title="Files Uploaded" description="0" />
      </div>

    
      <ChatbotsDisplaySection />
    </div>
  );
};

export default Dashboard;
