export interface GinasioFormValues {
  name: string;
  address: string;
  description: string;
  capacity: string;
  sports: string;
  resources: string;
  durations: string;
  minLeadMinutes: number;
  maxLeadDays: number;
  cancelLeadMinutes: number;
  active: boolean;
}

export type GinasioStatusFilter = "" | "true" | "false";

export const ginasioStatusOptions = [
  { value: "", label: "Todas" },
  { value: "true", label: "Ativos" },
  { value: "false", label: "Inativos" },
];
