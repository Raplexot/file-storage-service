"use client";

import { useEffect, ReactNode } from "react";
import { useAuthStore } from "@/store/auth.store";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  useEffect(() => {
    useAuthStore.getState().checkAuth();
  }, []);

  return children as React.ReactElement;
}