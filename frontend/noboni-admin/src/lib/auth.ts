import api from "./api";
import Cookies from "js-cookie";
import type { AdminProfile, ApiResponse } from "./types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  data?: { token?: string };
  message?: string;
}

export const authLogin = async (payload: LoginPayload): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>("/auth/login", payload);
  const token = res.data?.token ?? res.data?.data?.token;
  if (token) Cookies.set("token", token, { expires: 7 });
  return res.data;
};

export const authRegister = async (
  payload: RegisterPayload
): Promise<ApiResponse<null>> => {
  const res = await api.post<ApiResponse<null>>("/auth/register", payload);
  return res.data;
};

export const getAdminProfile = async (): Promise<ApiResponse<AdminProfile>> => {
  const res = await api.get<ApiResponse<AdminProfile>>("/admin/me");
  return res.data;
};

export const logout = (): void => {
  Cookies.remove("token");
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

export const isAuthenticated = (): boolean => !!Cookies.get("token");
