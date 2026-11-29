import type { Person } from "@/modules/people/domain/models/Person";
import type { User } from "@/modules/users/domain/models/User";

export class Client {
  id: string;
  personId: string;
  person: Person;
  team: string;
  active: boolean;
  user?: User;
  createdAt: Date;
  updatedAt: Date;
}
