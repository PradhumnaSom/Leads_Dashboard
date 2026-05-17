import axios from "axios";
import { ApiErrorResponse } from "../types/api";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("smartleads_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      const message = error.response?.data?.message ?? error.message;
      return Promise.reject(new Error(message));
    }

    return Promise.reject(error);
  }
);
