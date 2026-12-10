"use client";

import { useEffect, useState, useCallback } from "react";
import { getCurrentUser, logoutAction } from "@/app/_actions/auth";

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const signOut = async () => {
    try {
      await logoutAction();
    } finally {
      setUser(null);
      window.location.href = "/login";
    }
  };

  return {
    user,
    loading,
    signOut,
    isAuthenticated: !!user,
    refreshAuth: checkAuth,
  };
}
