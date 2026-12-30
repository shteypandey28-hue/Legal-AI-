/**
 * LexDraft AI — Auth Store
 * =========================
 * Global auth state management using Zustand.
 */

import { create } from "zustand";
import type { User } from "@/types";
import { authApi } from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOnboarded: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    role: string;
    bar_council_id?: string;
    phone?: string;
    firm_name?: string;
  }) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  verifyOTP: (phone: string, otp: string) => Promise<void>;
  onboard: (data: {
    full_name: string;
    role: string;
    preferred_courts?: string;
    practice_areas?: string;
  }) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("lexdraft_token") : null,
  isLoading: true,
  isAuthenticated: false,
  isOnboarded: false,

  login: async (email, password) => {
    const response = await authApi.login({ email, password });
    localStorage.setItem("lexdraft_token", response.access_token);
    set({
      user: response.user,
      token: response.access_token,
      isAuthenticated: true,
      isOnboarded: !!response.user.is_onboarded || response.user.role === "admin",
      isLoading: false,
    });
  },

  register: async (data) => {
    const response = await authApi.register(data as Parameters<typeof authApi.register>[0]);
    localStorage.setItem("lexdraft_token", response.access_token);
    set({
      user: response.user,
      token: response.access_token,
      isAuthenticated: true,
      isOnboarded: !!response.user.is_onboarded || response.user.role === "admin",
      isLoading: false,
    });
  },

  googleLogin: async (credential) => {
    const response = await authApi.googleLogin(credential);
    localStorage.setItem("lexdraft_token", response.access_token);
    set({
      user: response.user,
      token: response.access_token,
      isAuthenticated: true,
      isOnboarded: !!response.user.is_onboarded || response.user.role === "admin",
      isLoading: false,
    });
  },

  verifyOTP: async (phone, otp) => {
    const response = await authApi.verifyOTP(phone, otp);
    localStorage.setItem("lexdraft_token", response.access_token);
    set({
      user: response.user,
      token: response.access_token,
      isAuthenticated: true,
      isOnboarded: !!response.user.is_onboarded || response.user.role === "admin",
      isLoading: false,
    });
  },

  onboard: async (data) => {
    const user = await authApi.onboard(data);
    set({
      user,
      isOnboarded: true,
    });
  },

  logout: () => {
    localStorage.removeItem("lexdraft_token");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isOnboarded: false,
      isLoading: false,
    });
  },

  loadUser: async () => {
    const token = localStorage.getItem("lexdraft_token");
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }
    try {
      const user = await authApi.getProfile();
      set({
        user,
        isAuthenticated: true,
        isOnboarded: !!user.is_onboarded || user.role === "admin",
        isLoading: false,
      });
    } catch {
      localStorage.removeItem("lexdraft_token");
      set({ user: null, token: null, isAuthenticated: false, isOnboarded: false, isLoading: false });
    }
  },
}));
