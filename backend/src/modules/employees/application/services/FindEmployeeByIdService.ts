import { AppError } from "@/shared/errors/AppError";
import type { Employee } from "@/modules/employees/domain/models/Employee";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";

export class FindEmployeeByIdService {
  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async execute({ id }: { id: string }): Promise<{ employee: Employee }> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) throw new AppError("Funcionário não encontrado.", 404);
    return { employee };
  }
}
