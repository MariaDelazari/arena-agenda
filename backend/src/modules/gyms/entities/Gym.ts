import { Check, Column, Entity, OneToMany } from "typeorm";
import { TimestampedEntity } from "../../../shared/infra/typeorm/entities/TimestampedEntity";
import { DateException } from "./DateException";
import { WeeklyHour } from "./WeeklyHour";

@Entity("gyms")
@Check("CK_gyms_capacity", `"capacity" IS NULL OR "capacity" > 0`)
@Check("CK_gyms_policy", `"min_lead_minutes" >= 0 AND "max_lead_days" BETWEEN 1 AND 365 AND "cancel_lead_minutes" >= 0`)
export class Gym extends TimestampedEntity {
  @Column({ type: "varchar", length: 120 })
  name: string;

  @Column({ type: "text", default: "" })
  description: string;

  @Column({ type: "varchar", length: 300 })
  address: string;

  @Column({ type: "integer", nullable: true })
  capacity: number | null;

  /** Modalidades permitidas. */
  @Column({ type: "text", array: true, default: "{}" })
  sports: string[];

  /** Equipamentos e recursos disponíveis. */
  @Column({ type: "text", array: true, default: "{}" })
  resources: string[];

  /** Fuso IANA em que as datas e horários do ginásio são interpretados. */
  @Column({ type: "varchar", length: 64, default: "America/Sao_Paulo" })
  timezone: string;

  @Column({ type: "boolean", default: true })
  active: boolean;

  /** Durações de reserva permitidas, em minutos (múltiplos de 30). */
  @Column({ type: "integer", array: true, default: "{30,60,90,120}" })
  durations: number[];

  /** Antecedência mínima para reservar. O padrão é um dia, como define o artigo. */
  @Column({ name: "min_lead_minutes", type: "integer", default: 1440 })
  minLeadMinutes: number;

  @Column({ name: "max_lead_days", type: "integer", default: 60 })
  maxLeadDays: number;

  @Column({ name: "cancel_lead_minutes", type: "integer", default: 60 })
  cancelLeadMinutes: number;

  @OneToMany(() => WeeklyHour, (hour) => hour.gym)
  hours: WeeklyHour[];

  @OneToMany(() => DateException, (exception) => exception.gym)
  exceptions: DateException[];
}
