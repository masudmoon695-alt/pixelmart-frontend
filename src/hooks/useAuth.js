"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession, signOut as authSignOut } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { dashboardForRole } from "@/lib/constants";

export function useAuth() {
  const session = useSession();
  const data = session?.data;
  const baseUser = data?.user || null;
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Optionally hydrate with /me for freshest role/status (backend authority).
  const refreshProfile = useCallback(async () => {
    if (!baseUser) { setProfile(null); return null; }
    setProfileLoading(true);
    try {
      const res = await api.get("/me", { auth: true });
      const me = res?.data || res;
      setProfile(me);
      return me;
    } catch {
      // fall back to session user
      setProfile(null);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, [baseUser?.id]);

  useEffect(() => {
    if (baseUser) {
      refreshProfile();
    } else {
      setProfile(null);
    }
  }, [baseUser?.id, refreshProfile]);

  const user = profile || baseUser;
  const role = user?.role || "buyer";
  const status = user?.status || "active";
  const isPending = !!session?.isPending;
  const isAuthenticated = !!baseUser;

  const logout = useCallback(async (opts = {}) => {
    try {
      await authSignOut();
    } finally {
      if (typeof window !== "undefined") {
        try { window.localStorage.removeItem("pixelmart_cart"); } catch {}
      }
      if (opts.redirectTo && typeof window !== "undefined") {
        window.location.href = opts.redirectTo;
      }
    }
  }, []);

  return {
    session: data,
    user,
    role,
    status,
    isPending,
    isAuthenticated,
    isBlocked: status === "blocked" || status === "banned",
    dashboardUrl: dashboardForRole(role),
    refreshProfile,
    profileLoading,
    logout,
    error: session?.error || null,
  };
}
