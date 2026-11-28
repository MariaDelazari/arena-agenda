import type { Paginated, Role, User } from "../types";
import { api } from "./api";

export async function findUsers(search: string, page: number): Promise<Paginated<User>> {
  const { data } = await api.get<Paginated<User>>("/users", { params: { search: search.trim() || undefined, page } });
  return data;
}

export async function updateUserAccess(id: string, payload: { role: Role; active: boolean }): Promise<User> {
  const { data } = await api.patch<User>(`/users/${id}/access`, payload);
  return data;
}

export async function updateProfile(payload: { name: string; phone: string }): Promise<User> {
  const { data } = await api.patch<User>("/users/me", payload);
  return data;
}

export async function changePassword(payload: { currentPassword: string; password: string }): Promise<void> {
  await api.patch("/users/me/password", payload);
}

export async function findUserById(id: string): Promise<User> {
  const { data } = await api.get<User>(`/users/${id}`);
  return data;
}

export async function createUser(payload: { name: string; email: string; password: string; role: Role }): Promise<User> {
  const { data } = await api.post<User>("/users", payload);
  return data;
}
