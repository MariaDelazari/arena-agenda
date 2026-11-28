import type { Role } from "@/modules/users/domain/enums/Role";

export interface ICreateUserDto {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: Role;
}
