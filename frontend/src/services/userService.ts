import type { User } from "../types";
import { api } from "./api";

export async function updateProfile(payload: { name: string; phone: string }): Promise<User> {
  const { data } = await api.patch<User>("/users/me", payload);
  return data;
}

export async function changePassword(payload: { currentPassword: string; password: string }): Promise<void> {
  await api.patch("/users/me/password", payload);
}
