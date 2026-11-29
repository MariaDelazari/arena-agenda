import type { Person } from "@/modules/people/domain/models/Person";

export class PersonViewModel {
  static toHTTP(person: Person) {
    return {
      id: person.id,
      kind: person.kind,
      name: person.name,
      tradeName: person.tradeName,
      document: person.document,
      email: person.email,
      phone: person.phone,
      notes: person.notes,
    };
  }
}
