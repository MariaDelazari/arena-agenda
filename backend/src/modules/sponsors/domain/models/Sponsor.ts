import type { Person } from "@/modules/people/domain/models/Person";

export class Sponsor {
  id: string;
  personId: string;
  person: Person;
  contribution: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
