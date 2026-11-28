import type { DateExceptionPayload, Gym, GymPayload, GymSchedule, WeeklyHour } from "../types";
import { api } from "./api";

export async function findGyms(params: { search?: string; active?: boolean } = {}): Promise<Gym[]> {
  const { data } = await api.get<Gym[]>("/gyms", { params: { ...params, search: params.search?.trim() || undefined } });
  return data;
}

export async function findGymById(id: string): Promise<Gym> {
  const { data } = await api.get<Gym>(`/gyms/${id}`);
  return data;
}

export async function createGym(payload: GymPayload): Promise<Gym> {
  const { data } = await api.post<Gym>("/gyms", payload);
  return data;
}

export async function updateGym(id: string, payload: Partial<GymPayload>): Promise<Gym> {
  const { data } = await api.patch<Gym>(`/gyms/${id}`, payload);
  return data;
}

export async function deleteGym(id: string): Promise<void> {
  await api.delete(`/gyms/${id}`);
}

export async function findGymSchedule(id: string): Promise<GymSchedule> {
  const { data } = await api.get<GymSchedule>(`/gyms/${id}/schedule`);
  return data;
}

export async function updateWeeklyHours(id: string, hours: WeeklyHour[]): Promise<GymSchedule> {
  const { data } = await api.put<GymSchedule>(`/gyms/${id}/hours`, { hours });
  return data;
}

export async function saveDateException(id: string, payload: DateExceptionPayload): Promise<GymSchedule> {
  const { data } = await api.put<GymSchedule>(`/gyms/${id}/exceptions`, payload);
  return data;
}

export async function deleteDateException(id: string, exceptionId: string): Promise<GymSchedule> {
  const { data } = await api.delete<GymSchedule>(`/gyms/${id}/exceptions/${exceptionId}`);
  return data;
}
