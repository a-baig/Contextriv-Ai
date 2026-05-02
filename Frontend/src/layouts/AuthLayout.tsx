import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../hooks/useSession";
import { ROUTES } from "../utils/routes";

const AuthLayout = () => {
  const { session, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <span className="text-lg font-medium text-muted-foreground">
          Checking auth...
        </span>
      </div>
    );
  }

  if (session) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-background p-8 shadow-[0px_0px_12px_1px_rgba(0,0,0,0.1)]">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;