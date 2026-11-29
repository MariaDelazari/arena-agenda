import type { Client, ClientStatus, Employee, Paginated, PeopleFilters, PersonRole, PersonWithRoles, Sponsor } from "../types";
import { api } from "./api";

function resource<T, Extra extends object = object>(path: string) {
  return {
    findAll: async (filters: PeopleFilters & Extra = {} as PeopleFilters & Extra): Promise<Paginated<T>> => {
      const params = { ...filters, search: filters.search?.trim() || undefined };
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
export const clientService = {
  ...resource<Client, { status?: ClientStatus }>("/clients"),
  approve: async (id: string): Promise<Client> => (await api.patch<Client>(`/clients/${id}/approve`)).data,
  reject: async (id: string): Promise<Client> => (await api.patch<Client>(`/clients/${id}/reject`)).data,
};
export const sponsorService = resource<Sponsor>("/sponsors");

export const personService = resource<PersonWithRoles, { role?: PersonRole }>("/people");
