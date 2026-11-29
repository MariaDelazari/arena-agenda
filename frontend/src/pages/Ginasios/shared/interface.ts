export interface GinasioFormValues {
  name: string;
  address: string;
  description: string;
  capacity: string;
  sports: string[];
  resources: string[];
  durations: string[];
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

export const durationChoices = [30, 60, 90, 120, 150, 180, 240];
export const minLeadChoices = [0, 60, 120, 240, 720, 1440, 2880, 4320, 10080];
export const cancelLeadChoices = [0, 30, 60, 120, 240, 720, 1440, 2880];
export const maxLeadDayChoices = [7, 14, 30, 60, 90, 180, 365];

export const sportSuggestions = ["Futsal", "Vôlei", "Basquete", "Handebol", "Vôlei de praia", "Futevôlei", "Tênis", "Ginástica"];
export const resourceSuggestions = ["Vestiários", "Arquibancada", "Iluminação noturna", "Bebedouro", "Placar eletrônico", "Estacionamento"];
