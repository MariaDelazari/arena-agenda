import type { Permissao } from "../../../constants/permissions";

export interface GrupoPermissaoFormValues {
  name: string;
  description: string;
  active: boolean;
  permissions: Permissao[];
}
