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

export async function register(payload: { name: string; email: string; password: string }): Promise<User> {
  const { data } = await api.post<User>("/auth/register", payload);
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}
