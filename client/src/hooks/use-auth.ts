"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { ROUTES } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";
import type { LoginValues, RegisterValues } from "@/lib/schemas/auth";
import type { User } from "@/types/user";

/**
 * Request functions live beside the hooks that use them rather than in a
 * separate api/ layer — one definition per endpoint, no indirection to chase.
 */

async function fetchCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

/**
 * The session lives in an httpOnly cookie, so "is the user signed in" is only
 * answerable by asking the server. This query is that question, and its cache
 * entry is the client's single source of truth for identity.
 */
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
      // Seed the cache from the response so the shell has a name immediately
      // instead of firing /auth/me again on the next screen.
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
      // confirmPassword and acceptTerms are form-only concerns; the wire
      // schema rejects unknown keys, so only the three real fields are sent.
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

/**
 * The session cookie is httpOnly, so only the server can clear it — this
 * replaces the temporary client-side cookie wipe used before the API existed.
 *
 * A hard navigation rather than router.push: it drops every cached query and
 * forces proxy.ts to re-evaluate with the cookie genuinely gone. Logging out is
 * rare enough that a full reload is the right trade for certainty.
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.post("/auth/logout");
    },
    onSettled: () => {
      // onSettled, not onSuccess: if the request failed the user still asked
      // to leave, and the local session should not survive that.
      queryClient.clear();
      window.location.assign(ROUTES.login);
    },
  });
}
