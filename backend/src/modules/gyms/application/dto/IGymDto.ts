import type { Gym } from "@/modules/gyms/domain/models/Gym";

export type IGymDto = Omit<Gym, "id" | "createdAt" | "updatedAt">;
