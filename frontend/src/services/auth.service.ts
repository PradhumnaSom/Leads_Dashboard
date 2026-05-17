import { api } from "./api";
import { ApiSuccessResponse } from "../types/api";
import { AuthResponse, User } from "../types/auth";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const registerRequest = async (payload: RegisterPayload): Promise<AuthResponse> => {
  const response = await api.post<ApiSuccessResponse<AuthResponse>>("/auth/register", payload);
  return response.data.data;
};

export const loginRequest = async (payload: LoginPayload): Promise<AuthResponse> => {
  const response = await api.post<ApiSuccessResponse<AuthResponse>>("/auth/login", payload);
  return response.data.data;
};

export const profileRequest = async (): Promise<User> => {
  const response = await api.get<ApiSuccessResponse<User>>("/auth/me");
  return response.data.data;
};
