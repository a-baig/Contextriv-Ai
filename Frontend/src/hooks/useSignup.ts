import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/utils/routes";
import type { SignupValues } from "@/types/auth-types";
import { toast } from "react-toastify";

export const useSignup = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (values: SignupValues) => {
      const { data, error } = await authClient.signUp.email({
        name: values.fullname,
        email: values.email,
        password: values.password,
      });

      if (error) {
        throw new Error(error.message || "An error occurred during signup.");
      }
      return data;
    },
    onSuccess: () => {
      toast.success("Account created successfully!");
      navigate(ROUTES.login);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};