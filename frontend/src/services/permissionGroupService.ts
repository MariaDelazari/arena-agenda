import type { PermissionCatalogGroup, PermissionGroup } from "../types";
import { api } from "./api";

type PermissionGroupPayload = Omit<PermissionGroup, "id" | "employees">;

export async function findPermissionCatalog(): Promise<PermissionCatalogGroup[]> {
  return (await api.get<PermissionCatalogGroup[]>("/permission-groups/permissions")).data;
}

export async function findPermissionGroups(params: { search?: string; active?: boolean } = {}): Promise<PermissionGroup[]> {
  return (await api.get<PermissionGroup[]>("/permission-groups", { params: { search: params.search?.trim() || undefined, active: params.active } })).data;
}

export async function findPermissionGroupById(id: string): Promise<PermissionGroup> {
  return (await api.get<PermissionGroup>(`/permission-groups/${id}`)).data;
}

export async function createPermissionGroup(payload: PermissionGroupPayload): Promise<PermissionGroup> {
  return (await api.post<PermissionGroup>("/permission-groups", payload)).data;
}

export async function updatePermissionGroup(id: string, payload: PermissionGroupPayload): Promise<PermissionGroup> {
  return (await api.put<PermissionGroup>(`/permission-groups/${id}`, payload)).data;
}

export async function deletePermissionGroup(id: string): Promise<void> {
  await api.delete(`/permission-groups/${id}`);
}
