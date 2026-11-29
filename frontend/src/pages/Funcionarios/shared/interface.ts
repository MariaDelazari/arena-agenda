import type { PersonPayload } from "../../../types";

export interface FuncionarioFormValues {
  person: PersonPayload;
  permissionGroupId: string;
  hiredOn: string;
  active: boolean;
  email: string;
  password: string;
}
