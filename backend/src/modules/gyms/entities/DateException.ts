import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Gym } from "./Gym";

/** Substitui o funcionamento semanal em uma data: fechado ou com um período especial. */
@Entity("date_exceptions")
@Unique("UQ_date_exceptions_gym_date", ["gymId", "date"])
@Check(
  "CK_date_exceptions_window",
  `("closed" AND "opens" IS NULL AND "closes" IS NULL) OR (NOT "closed" AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0)`,
)
export class DateException {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, (gym) => gym.exceptions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @Column({ type: "date" })
  date: string;

  @Column({ type: "boolean", default: true })
  closed: boolean;

  @Column({ type: "integer", nullable: true })
  opens: number | null;

  @Column({ type: "integer", nullable: true })
  closes: number | null;

  @Column({ type: "varchar", length: 300, default: "" })
  reason: string;
}
