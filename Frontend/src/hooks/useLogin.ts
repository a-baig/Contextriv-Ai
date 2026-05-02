import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/utils/routes";
import type { LoginValues } from "@/types/auth-types";
import { toast } from "react-toastify";

export const useLogin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: LoginValues) => {
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        throw new Error(error.message || "An error occurred during login.");
      }
      return data;
    },
    onSuccess: async () => {
      toast.success("Login Successful");
      await queryClient.invalidateQueries({ queryKey: ["session"] });
      navigate(ROUTES.dashboard);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
