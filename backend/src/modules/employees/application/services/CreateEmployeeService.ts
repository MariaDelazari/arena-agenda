import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Employee } from "@/modules/employees/domain/models/Employee";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import type { CreateLoginService } from "@/modules/users/application/services/CreateLoginService";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { canAssignGroup } from "@/modules/permission_groups/domain/utils/hasPermission";
import type { ICreateEmployeeDto } from "../dto/IEmployeeDto";

interface IDependencies {
  employeeRepository: IEmployeeRepository;
  permissionGroupRepository: IPermissionGroupRepository;
  userRepository: IUserRepository;
  savePerson: SavePersonService;
  createLogin: CreateLoginService;
  auditEventRepository: IAuditEventRepository;
}

export class CreateEmployeeService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ actor, data }: { actor: Express.Request["user"]; data: ICreateEmployeeDto }): Promise<{ employee: Employee }> {
    const { employeeRepository, permissionGroupRepository, userRepository, savePerson, createLogin, auditEventRepository } = this.deps;

    const employee = await employeeRepository.runInTransaction(async (manager) => {
      const group = await permissionGroupRepository.findById(data.permissionGroupId, manager);
      if (!group?.active) throw new AppError("Escolha um grupo de permissão ativo.", 400);
      if (!canAssignGroup(actor, group)) throw new AppError("Você só pode atribuir grupos com permissões que você também possui.", 403);

      const person = await savePerson.execute({ actor, data: data.person }, manager);
      if (await employeeRepository.findByPersonId(person.id, manager)) {
        throw new AppError("Esta pessoa já está cadastrada como funcionário.", 409);
      }

      if (!(await userRepository.findByPersonId(person.id, manager))) {
        if (!data.login) throw new AppError("Informe o email e a senha de acesso do funcionário.", 400);
        await createLogin.execute({ personId: person.id, ...data.login }, manager);
      }

      const created = await employeeRepository.create({ personId: person.id, permissionGroupId: group.id, hiredOn: data.hiredOn }, manager);
      await auditEventRepository.create({ actorId: actor.id, entityType: "person", entityId: person.id, action: "EMPLOYEE_CREATED" }, manager);
      return created;
    });

    return { employee };
  }
}
