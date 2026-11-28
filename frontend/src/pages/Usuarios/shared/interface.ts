import type { Role } from "../../../types";

export interface UsuarioFormValues {
  role: Role;
  active: boolean;
}

export const roleOptions: { value: Role; label: string }[] = [
  { value: "USER", label: "Usuário — gerencia suas reservas" },
  { value: "ADMIN", label: "Administrador — gerencia a operação" },
];

export const roleLabel: Record<Role, string> = { ADMIN: "Administrador", USER: "Usuário" };
