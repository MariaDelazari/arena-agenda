import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { CreateEmployeeService } from "@/modules/employees/application/services/CreateEmployeeService";
import { FindEmployeeByIdService } from "@/modules/employees/application/services/FindEmployeeByIdService";
import { FindEmployeesService } from "@/modules/employees/application/services/FindEmployeesService";
import { UpdateEmployeeService } from "@/modules/employees/application/services/UpdateEmployeeService";
import { makeSavePersonService } from "@/modules/people/infra/factories/makePersonServices";
import { makePermissionGroupRepository } from "@/modules/permission_groups/infra/factories/makePermissionGroupRepository";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { makeCreateLoginService } from "@/modules/users/infra/factories/makeUserServices";
import { makeEmployeeRepository } from "./makeEmployeeRepository";

export function makeFindEmployeesService() {
  return new FindEmployeesService(makeEmployeeRepository());
}

export function makeFindEmployeeByIdService() {
  return new FindEmployeeByIdService(makeEmployeeRepository());
}

export function makeCreateEmployeeService() {
  return new CreateEmployeeService({
    employeeRepository: makeEmployeeRepository(),
    permissionGroupRepository: makePermissionGroupRepository(),
    userRepository: makeUserRepository(),
    savePerson: makeSavePersonService(),
    createLogin: makeCreateLoginService(),
    auditEventRepository: makeAuditEventRepository(),
  });
}

export function makeUpdateEmployeeService() {
  return new UpdateEmployeeService({
    employeeRepository: makeEmployeeRepository(),
    permissionGroupRepository: makePermissionGroupRepository(),
    savePerson: makeSavePersonService(),
    auditEventRepository: makeAuditEventRepository(),
  });
}
