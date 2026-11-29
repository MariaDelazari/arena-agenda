import type { PersonKind } from "@/modules/people/domain/enums/PersonKind";

export interface IPersonDto {
  kind: PersonKind;
  name: string;
  tradeName: string;
  document: string | null;
  email: string;
  phone: string;
  notes: string;
}
