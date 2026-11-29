import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { Employee } from "@/modules/employees/domain/models/Employee";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import { canAssignGroup } from "@/modules/permission_groups/domain/utils/hasPermission";
import type { IUpdateEmployeeDto } from "../dto/IEmployeeDto";

interface IDependencies {
  employeeRepository: IEmployeeRepository;
  permissionGroupRepository: IPermissionGroupRepository;
  savePerson: SavePersonService;
  auditEventRepository: IAuditEventRepository;
}

interface IRequest {
  actor: Express.Request["user"];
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
      const self = current.personId === actor.personId;
      if (self && !data.active) throw new AppError("Você não pode desativar o próprio cadastro.", 409);
      if (!self && !canAssignGroup(actor, current.permissionGroup)) {
        throw new AppError("Você não pode alterar um funcionário com permissões que você não possui.", 403);
      }

      const group = await permissionGroupRepository.findById(data.permissionGroupId, manager);
      if (!group) throw new AppError("Grupo de permissão não encontrado.", 404);
      if (group.id !== current.permissionGroupId) {
        if (self) throw new AppError("Você não pode alterar o próprio grupo de permissão.", 403);
        if (!canAssignGroup(actor, group)) throw new AppError("Você só pode atribuir grupos com permissões que você também possui.", 403);
      }

      await permissionGroupRepository.lockManagers(manager);
      await savePerson.execute({ actor, data: data.person, personId: current.personId }, manager);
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
