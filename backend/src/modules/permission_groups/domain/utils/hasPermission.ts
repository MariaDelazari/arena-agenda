import type { Permissions } from "../enums/Permissions";

export function hasPermission(user: { permissions: Permissions[] }, ...required: Permissions[]): boolean {
  return required.every((permission) => user.permissions.includes(permission));
}
