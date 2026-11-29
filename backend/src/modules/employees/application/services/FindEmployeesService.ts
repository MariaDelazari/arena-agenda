import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { Employee } from "@/modules/employees/domain/models/Employee";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";

export class FindEmployeesService {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  execute(filter: IFilterPeopleDto): Promise<IPaginatedResult<Employee>> {
    return this.employeeRepository.findAll(filter);
  }
}
