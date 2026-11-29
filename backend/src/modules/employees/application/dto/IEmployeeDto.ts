import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";

export interface IEmployeeDto {
  person: IPersonDto;
  permissionGroupId: string;
  hiredOn: string | null;
}

export interface ICreateEmployeeDto extends IEmployeeDto {
  login: { email: string; password: string } | null;
}

export interface IUpdateEmployeeDto extends IEmployeeDto {
  active: boolean;
}

