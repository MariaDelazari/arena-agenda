import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { Person } from "@/modules/people/domain/models/Person";
import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import type { IPersonDto } from "../dto/IPersonDto";

interface IRequest {
  actor?: Express.Request["user"];
  data: IPersonDto;
  personId?: string;
}

const editPermissionByRole = {
  employee: Permissions.FUNCIONARIOS_EDITAR,
  client: Permissions.CLIENTES_EDITAR,
  sponsor: Permissions.PATROCINADORES_EDITAR,
} as const;

export class SavePersonService {
  constructor(private readonly personRepository: IPersonRepository) {}

  async execute({ actor, data, personId }: IRequest, manager: EntityManager): Promise<Person> {
    const sameDocument = data.document ? await this.personRepository.findByDocument(data.document, manager) : null;

    if (!personId) return sameDocument ?? this.personRepository.create(data, manager);

    if (sameDocument && sameDocument.id !== personId) throw new AppError("Já existe outra pessoa com este documento.", 409);
    const person = await this.personRepository.findById(personId, manager);
    if (!person) throw new AppError("Pessoa não encontrada.", 404);

    const roles = await this.personRepository.findRoles(personId, manager);
    const missing = roles.filter((role) => !actor || !hasPermission(actor, editPermissionByRole[role]));
    if (missing.length) throw new AppError("Esta pessoa tem outros cadastros que você não pode alterar. Peça a quem tem acesso a todos eles.", 403);

    return this.personRepository.save(Object.assign(person, data), manager);
  }
}
