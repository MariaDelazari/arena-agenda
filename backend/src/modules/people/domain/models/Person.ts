import type { PersonKind } from "../enums/PersonKind";

export class Person {
  id: string;
  kind: PersonKind;
  name: string;
  tradeName: string;
  document: string | null;
  email: string;
  phone: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}
