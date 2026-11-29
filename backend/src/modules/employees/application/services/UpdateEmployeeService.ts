import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Employee } from "@/modules/employees/domain/models/Employee";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import type { IUpdateEmployeeDto } from "../dto/IEmployeeDto";

interface IDependencies {
  employeeRepository: IEmployeeRepository;
  permissionGroupRepository: IPermissionGroupRepository;
  savePerson: SavePersonService;
  auditEventRepository: IAuditEventRepository;
}

interface IRequest {
  actor: { id: string; personId: string };
  id: string;
  data: IUpdateEmployeeDto;
}

export class UpdateEmployeeService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ actor, id, data }: IRequest): Promise<{ employee: Employee }> {
    const { employeeRepository, permissionGroupRepository, savePerson, auditEventRepository } = this.deps;

    const employee = await employeeRepository.runInTransaction(async (manager) => {
      const current = await employeeRepository.findById(id, manager);
      if (!current) throw new AppError("Funcionário não encontrado.", 404);
      if (current.personId === actor.personId && !data.active) throw new AppError("Você não pode desativar o próprio cadastro.", 409);

      const group = await permissionGroupRepository.findById(data.permissionGroupId, manager);
      if (!group) throw new AppError("Grupo de permissão não encontrado.", 404);

      await savePerson.execute({ data: data.person, personId: current.personId }, manager);
      await employeeRepository.save(
        Object.assign(current, { permissionGroupId: group.id, permissionGroup: group, hiredOn: data.hiredOn, active: data.active }),
        manager,
      );

      if (!(await permissionGroupRepository.existsActiveManager(manager))) {
        throw new AppError("É necessário manter ao menos um funcionário ativo que gerencie grupos de permissão.", 409);
      }

      await auditEventRepository.create({ actorId: actor.id, entityType: "person", entityId: current.personId, action: "EMPLOYEE_UPDATED" }, manager);
      return (await employeeRepository.findById(id, manager))!;
    });

    return { employee };
  }
}
