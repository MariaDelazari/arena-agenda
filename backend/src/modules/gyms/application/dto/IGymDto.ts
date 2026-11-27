import type { Gym } from "../../domain/models/Gym";

export type IGymDto = Omit<Gym, "id" | "createdAt" | "updatedAt">;
