"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "@/services/apiClient";

type AuthUser = { id: string; email: string; name: string; role: string };
type AuthMe = { user: AuthUser };

const AuthContext = createContext<{
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  selectedRole: string | null;
  setSelectedRole: (role: string) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  register: (userData: unknown) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  socialLogin: (provider: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  logout: () => Promise<void>;
  getLoginStats: () => Promise<unknown>;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string; name: string; role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadMe = async () => {
      try {
        const { data } = await api<AuthMe>("/auth/me");
        if (mounted) {
          setUser(data.user);
          setSelectedRole(data.user.role);
        }
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    loadMe();
    return () => { mounted = false; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await api<AuthMe>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
      setSelectedRole(data.user.role);
      return { success: true, user: data.user };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (userData: unknown) => {
    setIsLoading(true);
    try {
      const { data } = await api<AuthMe>("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
      });
      setUser(data.user);
      setSelectedRole(data.user.role);
      return { success: true, user: data.user };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const socialLogin = useCallback(async (provider: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const email = `social_${Date.now()}@${provider}.com`;
      const { data } = await api<AuthMe>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: `New ${provider} User`, email, password: "", role: "creator", authProvider: provider }),
      });
      setUser(data.user);
      setSelectedRole(data.user.role);
      return { success: true, user: data.user };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try { await api<unknown>("/auth/logout", { method: "POST" }); } catch {}
    setUser(null);
    setSelectedRole(null);
  }, []);

  const getLoginStats = useCallback(async () => {
    const { data } = await api<unknown>("/analytics/logins");
    return data;
  }, []);

  const value = {
    user, isLoading, isAuthenticated: !!user, selectedRole, setSelectedRole,
    login, register, socialLogin, logout, getLoginStats,
  };

  if (isLoading) {
    return (
      <AuthContext.Provider value={{ user: null, isLoading: true, isAuthenticated: false, selectedRole: null, setSelectedRole, login, register, socialLogin, logout, getLoginStats }}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0B0F]">
          <div className="w-12 h-12 rounded-full bg-sapphire-600 flex items-center justify-center text-[10px] font-bold text-white animate-spin">IW</div>
        </div>
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider.");
  return context;
}

export default AuthContext;