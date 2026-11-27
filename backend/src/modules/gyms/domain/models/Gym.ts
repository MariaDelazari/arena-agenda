export class Gym {
  id: string;
  name: string;
  description: string;
  address: string;
  capacity: number | null;
  /** Modalidades permitidas. */
  sports: string[];
  /** Equipamentos e recursos disponíveis. */
  resources: string[];
  active: boolean;
  /** Durações de reserva permitidas, em minutos (múltiplos de 30). */
  durations: number[];
  /** Antecedência mínima para reservar; o padrão é um dia, como define o artigo. */
  minLeadMinutes: number;
  maxLeadDays: number;
  cancelLeadMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}
