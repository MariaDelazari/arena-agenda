import type { Client, Employee, Paginated, PeopleFilters, Sponsor } from "../types";
import { api } from "./api";

function resource<T>(path: string) {
  return {
    findAll: async (filters: PeopleFilters = {}): Promise<Paginated<T>> => {
      const params = { search: filters.search?.trim() || undefined, active: filters.active, page: filters.page };
      const { data } = await api.get<Paginated<T>>(path, { params });
      return data;
    },
    findById: async (id: string): Promise<T> => (await api.get<T>(`${path}/${id}`)).data,
    create: async (payload: object): Promise<T> => (await api.post<T>(path, payload)).data,
    update: async (id: string, payload: object): Promise<T> => (await api.put<T>(`${path}/${id}`, payload)).data,
    remove: async (id: string): Promise<void> => {
      await api.delete(`${path}/${id}`);
    },
  };
}

export const employeeService = resource<Employee>("/employees");
export const clientService = resource<Client>("/clients");
export const sponsorService = resource<Sponsor>("/sponsors");
