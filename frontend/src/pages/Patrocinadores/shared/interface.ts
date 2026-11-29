import type { PersonPayload } from "../../../types";

export interface PatrocinadorFormValues {
  person: PersonPayload;
  contribution: string;
  active: boolean;
}
