import type { IPaginationDto } from "@/shared/dto/IPaginationDto";

export interface IFilterRequestLogsDto extends IPaginationDto {
  search: string;
  module?: string;
  method?: string;
  success?: boolean;
  dateFrom?: string;
  dateTo?: string;
}
