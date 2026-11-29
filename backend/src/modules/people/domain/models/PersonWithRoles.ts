import type { Person } from "./Person";

export interface PersonWithRoles extends Person {
  employeeId: string | null;
  clientId: string | null;
  sponsorId: string | null;
  loginEmail: string | null;
}

export type PersonRole = "employee" | "client" | "sponsor";
