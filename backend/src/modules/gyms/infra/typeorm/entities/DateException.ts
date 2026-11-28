import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import type { DateException as DateExceptionModel } from "@/modules/gyms/domain/models/DateException";
import { Gym } from "./Gym";

@Entity("date_exceptions")
@Unique("UQ_date_exceptions_gym_date", ["gymId", "date"])
@Check(
  "CK_date_exceptions_window",
  `("closed" AND "opens" IS NULL AND "closes" IS NULL) OR (NOT "closed" AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0)`,
)
export class DateException implements DateExceptionModel {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, (gym) => gym.exceptions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @Column({ name: "date", type: "date" })
  date: string;

  @Column({ name: "closed", type: "boolean", default: true })
  closed: boolean;

  @Column({ name: "opens", type: "integer", nullable: true })
  opens: number | null;

  @Column({ name: "closes", type: "integer", nullable: true })
  closes: number | null;

  @Column({ name: "reason", type: "varchar", length: 300, default: "" })
  reason: string;
}
