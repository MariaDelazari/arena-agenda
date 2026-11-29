import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";

export interface ICreateClientDto {
  person: IPersonDto;
  team: string;
  login: { email: string; password: string } | null;
}

export interface IUpdateClientDto {
  person: IPersonDto;
  team: string;
  active: boolean;
}
