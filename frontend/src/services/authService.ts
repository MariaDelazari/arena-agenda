import type { User } from "../types";
import { api } from "./api";

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

export async function login(payload: { email: string; password: string }): Promise<User> {
  const { data } = await api.post<User>("/auth/login", payload);
  return data;
}

export async function register(payload: { name: string; email: string; password: string }): Promise<string> {
  const { data } = await api.post<{ message: string }>("/auth/register", payload);
  return data.message;
}

export async function forgotPassword(email: string): Promise<void> {
  await api.post("/auth/forgot-password", { email });
}

export async function resetPassword(payload: { token: string; password: string }): Promise<void> {
  await api.post("/auth/reset-password", payload);
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}
