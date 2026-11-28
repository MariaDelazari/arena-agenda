import type { EntityManager } from "typeorm";
import type { IPaginatedResult, IPaginationDto } from "@/shared/dto/IPaginationDto";
import type { ICreateUserDto } from "@/modules/users/application/dto/ICreateUserDto";
import type { User } from "../models/User";

export interface IUserRepository {
  create(data: ICreateUserDto, manager?: EntityManager): Promise<User>;
  findAll(filter: IPaginationDto & { search: string }): Promise<IPaginatedResult<User>>;
  findById(id: string, manager?: EntityManager): Promise<User | null>;
  findByEmail(email: string, manager?: EntityManager): Promise<User | null>;
  save(user: User, manager?: EntityManager): Promise<User>;
  existsActiveAdmin(manager?: EntityManager): Promise<boolean>;
  countActive(): Promise<number>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
