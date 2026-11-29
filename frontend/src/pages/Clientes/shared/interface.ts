import type { PersonPayload } from "../../../types";

export interface ClienteFormValues {
  person: PersonPayload;
  team: string;
  active: boolean;
  withLogin: boolean;
  email: string;
  password: string;
}
