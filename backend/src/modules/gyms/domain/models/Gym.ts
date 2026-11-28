export class Gym {
  id: string;
  name: string;
  description: string;
  address: string;
  capacity: number | null;
  sports: string[];
  resources: string[];
  active: boolean;
  durations: number[];
  minLeadMinutes: number;
  maxLeadDays: number;
  cancelLeadMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}
