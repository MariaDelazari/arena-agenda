import { Permissions } from "../enums/Permissions";

type Actor = { permissions: Permissions[] };

export function hasPermission(user: Actor, ...required: Permissions[]): boolean {
  return required.every((permission) => user.permissions.includes(permission));
}

export function canAssignGroup(actor: Actor, group: { permissions: Permissions[] }): boolean {
  return hasPermission(actor, Permissions.GRUPOS_PERMISSAO_GERENCIAR) || hasPermission(actor, ...group.permissions);
}
