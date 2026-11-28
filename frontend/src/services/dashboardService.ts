import type { Dashboard } from "../types";
import { api } from "./api";

export async function findDashboard(): Promise<Dashboard> {
  const { data } = await api.get<Dashboard>("/dashboard");
  return data;
}
