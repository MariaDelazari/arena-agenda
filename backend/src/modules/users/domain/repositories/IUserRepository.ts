import type { EntityManager } from "typeorm";
import type { ICreateUserDto } from "@/modules/users/application/dto/ICreateUserDto";
import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { User } from "../models/User";

export interface IUserRepository {
  create(data: ICreateUserDto, manager?: EntityManager): Promise<User>;
  findById(id: string, manager?: EntityManager): Promise<User | null>;
  findByEmail(email: string, manager?: EntityManager): Promise<User | null>;
  findByPersonId(personId: string, manager?: EntityManager): Promise<User | null>;
  findPermissions(personId: string): Promise<Permissions[]>;
  save(user: User, manager?: EntityManager): Promise<User>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
