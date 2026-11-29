import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { Person } from "@/modules/people/domain/models/Person";
import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";
import type { IPersonDto } from "../dto/IPersonDto";

export class SavePersonService {
  constructor(private readonly personRepository: IPersonRepository) {}

  async execute({ data, personId }: { data: IPersonDto; personId?: string }, manager: EntityManager): Promise<Person> {
    const sameDocument = data.document ? await this.personRepository.findByDocument(data.document, manager) : null;

    if (personId) {
      if (sameDocument && sameDocument.id !== personId) throw new AppError("Já existe outra pessoa com este documento.", 409);
      const person = await this.personRepository.findById(personId, manager);
      if (!person) throw new AppError("Pessoa não encontrada.", 404);
      return this.personRepository.save(Object.assign(person, data), manager);
    }

    if (sameDocument) return this.personRepository.save(Object.assign(sameDocument, data), manager);
    return this.personRepository.create(data, manager);
  }
}
