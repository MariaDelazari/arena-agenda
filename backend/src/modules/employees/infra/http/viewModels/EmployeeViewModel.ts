import type { Employee } from "@/modules/employees/domain/models/Employee";
import { PersonViewModel } from "@/modules/people/infra/http/viewModels/PersonViewModel";

export class EmployeeViewModel {
  static toHTTP(employee: Employee) {
    return {
      id: employee.id,
      person: PersonViewModel.toHTTP(employee.person),
      permissionGroup: { id: employee.permissionGroup.id, name: employee.permissionGroup.name },
      hiredOn: employee.hiredOn,
      active: employee.active,
      login: employee.user ? { email: employee.user.email, active: employee.user.active } : null,
    };
  }

  static toHTTPList(employees: Employee[], meta: { page: number; limit: number; total: number }) {
    return { data: employees.map(EmployeeViewModel.toHTTP), meta };
  }
}
