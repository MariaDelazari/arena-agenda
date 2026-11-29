import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";

export interface ISponsorDto {
  person: IPersonDto;
  contribution: string;
  active: boolean;
}
