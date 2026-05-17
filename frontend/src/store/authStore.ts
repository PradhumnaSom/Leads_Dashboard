import { create } from "zustand";
import {
  loginRequest,
  profileRequest,
  registerRequest,
  LoginPayload,
  RegisterPayload
} from "../services/auth.service";
import { User } from "../types/auth";

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const TOKEN_KEY = "smartleads_token";
const getStoredToken = (): string | null => {
  try {
    return typeof window !== "undefined" && window.localStorage
      ? window.localStorage.getItem(TOKEN_KEY)
      : null;
  } catch (_error) {
    return null;
  }
};

const setStoredToken = (token: string): void => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(TOKEN_KEY, token);
    }
  } catch (_error) {
    // no-op in restricted environments
  }
};

const clearStoredToken = (): void => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch (_error) {
    // no-op in restricted environments
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  token: getStoredToken(),
  user: null,
  isLoading: false,
  hydrate: async () => {
    const token = getStoredToken();

    if (!token) {
      set({ token: null, user: null });
      return;
    }

    set({ isLoading: true, token });

    try {
      const user = await profileRequest();
      set({ user, token });
    } catch (_error) {
      clearStoredToken();
      set({ token: null, user: null });
    } finally {
      set({ isLoading: false });
    }
  },
  login: async (payload) => {
    set({ isLoading: true });
    try {
      const data = await loginRequest(payload);
      setStoredToken(data.token);
      set({ token: data.token, user: data.user });
    } finally {
      set({ isLoading: false });
    }
  },
  register: async (payload) => {
    set({ isLoading: true });
    try {
      const data = await registerRequest(payload);
      setStoredToken(data.token);
      set({ token: data.token, user: data.user });
    } finally {
      set({ isLoading: false });
    }
  },
  logout: () => {
    clearStoredToken();
    set({ token: null, user: null });
  }
}));
