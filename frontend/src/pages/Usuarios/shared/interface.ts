import type { Role } from "../../../types";

export interface UsuarioFormValues {
  name: string;
  email: string;
  password: string;
  role: Role;
  active: boolean;
}

export const roleOptions: { value: Role; label: string }[] = [
  { value: "USER", label: "Usuário — gerencia as próprias reservas" },
  { value: "ADMIN", label: "Administrador — gerencia ginásios, reservas e usuários" },
];

export const roleLabel: Record<Role, string> = { ADMIN: "Administrador", USER: "Usuário" };
