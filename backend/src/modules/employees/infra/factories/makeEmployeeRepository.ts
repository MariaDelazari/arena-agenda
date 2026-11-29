import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import { TypeOrmEmployeeRepository } from "../typeorm/repositories/TypeOrmEmployeeRepository";

export function makeEmployeeRepository(): IEmployeeRepository {
  return new TypeOrmEmployeeRepository();
}
