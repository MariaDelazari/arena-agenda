import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Gym } from "./Gym";

/** Período de funcionamento de um dia da semana (0 = domingo), em minutos desde 00:00. */
@Entity("weekly_hours")
@Index("IDX_weekly_hours_gym_day", ["gymId", "weekday"])
@Check(
  "CK_weekly_hours_grid",
  `"weekday" BETWEEN 0 AND 6 AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0`,
)
export class WeeklyHour {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, (gym) => gym.hours, { onDelete: "CASCADE" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @Column({ type: "smallint" })
  weekday: number;

  @Column({ type: "integer" })
  opens: number;

  @Column({ type: "integer" })
  closes: number;
}
