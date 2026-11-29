export interface IFilterPeopleDto {
  search: string;
  active?: boolean;
  page: number;
  limit: number;
}
