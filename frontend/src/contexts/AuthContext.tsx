"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { AxiosResponse } from "axios";
import api from "../lib/api";
import type {
  AddActivityPayload,
  AuthResponse,
  LoginPayload,
  Meeting,
  RegisterPayload,
  User,
} from "../types/api";

interface MessageResponse {
  message: string;
}

interface AuthContextValue {
  userData: User | null;
  token: string | null;
  isAuthReady: boolean;
  handleRegister: (
    name: string,
    username: string,
    password: string,
  ) => Promise<string>;
  handleLogin: (username: string, password: string) => Promise<void>;
  getHistoryOfUser: () => Promise<Meeting[]>;
  addToUserHistory: (
    meetingCode: string,
  ) => Promise<AxiosResponse<MessageResponse>>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const userData: User | null = null;
  const [token, setToken] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    const restoreToken = async () => {
      await Promise.resolve();
      if (!isActive) return;

      setToken(window.localStorage.getItem("token"));
      setIsAuthReady(true);
    };

    void restoreToken();

    return () => {
      isActive = false;
    };
  }, []);

  const handleRegister: AuthContextValue["handleRegister"] = async (
    name,
    username,
    password,
  ) => {
    const payload: RegisterPayload = { name, username, password };
    const response = await api.post<MessageResponse>("/register", payload);
    return response.data.message;
  };

  const handleLogin: AuthContextValue["handleLogin"] = async (
    username,
    password,
  ) => {
    const payload: LoginPayload = { username, password };
    const response = await api.post<AuthResponse>("/login", payload);

    window.localStorage.setItem("token", response.data.token);
    setToken(response.data.token);
    router.push("/home");
  };

  const getHistoryOfUser: AuthContextValue["getHistoryOfUser"] = async () => {
    const token = window.localStorage.getItem("token");
    if (!token) {
      throw new Error("Cannot load user history without an authentication token");
    }

    const response = await api.get<Meeting[]>("/get_all_activity", {
      params: { token },
    });
    return response.data;
  };

  const addToUserHistory: AuthContextValue["addToUserHistory"] = async (
    meetingCode,
  ) => {
    const token = window.localStorage.getItem("token");
    if (!token) {
      throw new Error("Cannot add to user history without an authentication token");
    }

    const payload: AddActivityPayload = {
      token,
      meeting_code: meetingCode,
    };
    return api.post<MessageResponse>("/add_to_activity", payload);
  };

  const logout = () => {
    window.localStorage.removeItem("token");
    setToken(null);
    router.replace("/auth");
  };

  const value: AuthContextValue = {
    userData,
    token,
    isAuthReady,
    handleRegister,
    handleLogin,
    getHistoryOfUser,
    addToUserHistory,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
