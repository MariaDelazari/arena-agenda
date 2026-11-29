import type { Person } from "@/modules/people/domain/models/Person";
import type { User } from "@/modules/users/domain/models/User";
import type { ClientStatus } from "../enums/ClientStatus";

export class Client {
  id: string;
  personId: string;
  person: Person;
  team: string;
  status: ClientStatus;
  active: boolean;
  user?: User;
  createdAt: Date;
  updatedAt: Date;
}
