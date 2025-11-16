"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function HomePage() {
  const router = useRouter();
  const { token, login } = useAuthStore();

  useEffect(() => {
    if (token) {
      router.replace("/dashboard/files");
    } else {
      router.replace("/auth/login");
    }
  }, [token, router]);

  return null;
}
