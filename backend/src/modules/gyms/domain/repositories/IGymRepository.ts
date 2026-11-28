import type { EntityManager } from "typeorm";
import type { IGymDto } from "@/modules/gyms/application/dto/IGymDto";
import type { Gym } from "../models/Gym";

export interface IGymRepository {
  create(data: IGymDto, manager?: EntityManager): Promise<Gym>;
  findAll(filter: { search: string; active?: boolean }): Promise<Gym[]>;
  findById(id: string, manager?: EntityManager): Promise<Gym | null>;
  findByIdForUpdate(id: string, manager: EntityManager): Promise<Gym | null>;
  save(gym: Gym, manager?: EntityManager): Promise<Gym>;
  delete(id: string, manager?: EntityManager): Promise<void>;
  countActive(): Promise<number>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
