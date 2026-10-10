import type { Window } from "../domain/scheduling";
export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "ADMIN" | "USER";
  active: boolean;
  version: number;
};
export type Gym = {
  id: string;
  name: string;
  description: string;
  address: string;
  capacity: number | null;
  sports: string[];
  resources: string[];
  timezone: string;
  active: boolean;
  durations: number[];
  minLeadMinutes: number;
  maxLeadDays: number;
  cancelLeadMinutes: number;
  version: number;
};
export type Hours = Window & { weekday: number };
export type Exception = {
  id: string;
  gymId: string;
  date: string;
  closed: boolean;
  windows: Window[];
  reason: string;
};
export type Entry = {
  id: string;
  gymId: string;
  gymName: string;
  timezone: string;
  userId: string;
  userName: string;
  kind: "BOOKING" | "BLOCK";
  date: string;
  starts: number;
  ends: number;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
  title: string;
  notes: string;
  version: number;
  startEpoch: number;
  endEpoch: number;
};
export type Slot = {
  minute: number;
  state: "available" | "occupied" | "blocked" | "unavailable";
  reason: string;
};
export type Availability = {
  date: string;
  duration: number;
  timezone: string;
  slots: Slot[];
  hours: Window[];
};
export type AuthState = {
  user: User | null;
};
