import type { Person } from "@/modules/people/domain/models/Person";

export class User {
  id: string;
  personId: string;
  person: Person;
  email: string;
  passwordHash: string;
  passwordChangedAt: Date | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
