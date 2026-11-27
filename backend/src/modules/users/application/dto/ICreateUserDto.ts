import type { Role } from "../../domain/enums/Role";

export interface ICreateUserDto {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: Role;
}
