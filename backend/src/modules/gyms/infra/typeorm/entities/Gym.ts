import { Check, Column, Entity, OneToMany } from "typeorm";
import { EntityDefault } from "../../../../../shared/infra/typeorm/entities/EntityDefault";
import type { Gym as GymModel } from "../../../domain/models/Gym";
import { DateException } from "./DateException";
import { WeeklyHour } from "./WeeklyHour";

@Entity("gyms")
@Check("CK_gyms_capacity", `"capacity" IS NULL OR "capacity" > 0`)
@Check("CK_gyms_policy", `"min_lead_minutes" >= 0 AND "max_lead_days" BETWEEN 1 AND 365 AND "cancel_lead_minutes" >= 0`)
export class Gym extends EntityDefault implements GymModel {
  @Column({ name: "name", type: "varchar", length: 120 })
  name: string;

  @Column({ name: "description", type: "text", default: "" })
  description: string;

  @Column({ name: "address", type: "varchar", length: 300 })
  address: string;

  @Column({ name: "capacity", type: "integer", nullable: true })
  capacity: number | null;

  @Column({ name: "sports", type: "text", array: true, default: "{}" })
  sports: string[];

  @Column({ name: "resources", type: "text", array: true, default: "{}" })
  resources: string[];

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;

  @Column({ name: "durations", type: "integer", array: true, default: "{30,60,90,120}" })
  durations: number[];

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
