import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../hooks/useSession";
import { ROUTES } from "../utils/routes";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

const ProtectedLayout = () => {
  const { session, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading App...
      </div>
    );
  }

  if (!session) {
    return <Navigate to={ROUTES.login} replace />;
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />

        <main className="flex-1  h-fit  text-white">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
};

export default ProtectedLayout;
