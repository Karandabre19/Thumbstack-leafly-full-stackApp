"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { ROUTES } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";
import type { LoginValues, RegisterValues } from "@/lib/schemas/auth";
import type { User } from "@/types/user";

async function fetchCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: fetchCurrentUser,
    // Identity rarely changes mid-session, and proxy.ts already gates routes.
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: LoginValues) => {
      const { data } = await api.post<User>("/auth/login", values);
      return data;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
    },
    // Errors are handled by the form, which maps field errors onto inputs.
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: RegisterValues) => {
      const { data } = await api.post<User>("/auth/register", {
        name: values.name,
        email: values.email,
        password: values.password,
      });
      return data;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      toast.success(`Welcome to Leafly, ${user.name.split(" ")[0]}`);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.post("/auth/logout");
    },
    onSettled: () => {
      queryClient.clear();
      window.location.assign(ROUTES.login);
    },
  });
}
