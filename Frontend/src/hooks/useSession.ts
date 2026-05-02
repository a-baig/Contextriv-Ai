import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth-client";
import type { Session } from "@/types/auth-types";

export const useSession = () => {
  const queryClient = useQueryClient();

  const {
    data: session,
    isLoading,
    error,
  } = useQuery<Session | null>({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data || null;
    },
    refetchOnWindowFocus: false,
    retry: false,
  });

  const logout = async () => {
    await authClient.signOut();

    queryClient.setQueryData(["session"], null);

    queryClient.clear();
    window.location.reload();
  };

  return {
    session,
    isLoading,
    error,
    logout,
  };
};
