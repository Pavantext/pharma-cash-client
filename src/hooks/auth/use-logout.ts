"use client";

import { useMutation } from "@tanstack/react-query";
import { logout, logoutEverywhere } from "@/lib/api/auth";
import { endSessionLocally } from "@/lib/api/client";

export function useLogout() {
  return useMutation({
    mutationFn: logout,
    // Sign out locally even if the network call fails (for example, offline).
    onSettled: endSessionLocally,
  });
}

export function useLogoutEverywhere() {
  return useMutation({
    mutationFn: logoutEverywhere,
    onSettled: endSessionLocally,
  });
}
