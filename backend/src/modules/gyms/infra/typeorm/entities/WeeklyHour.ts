import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import type { WeeklyHour as WeeklyHourModel } from "@/modules/gyms/domain/models/WeeklyHour";
import { Gym } from "./Gym";

@Entity("weekly_hours")
@Index("IDX_weekly_hours_gym_day", ["gymId", "weekday"])
@Check(
  "CK_weekly_hours_grid",
  `"weekday" BETWEEN 0 AND 6 AND "opens" >= 0 AND "closes" <= 1440 AND "opens" < "closes" AND "opens" % 30 = 0 AND "closes" % 30 = 0`,
)
export class WeeklyHour implements WeeklyHourModel {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, (gym) => gym.hours, { onDelete: "CASCADE" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @Column({ name: "weekday", type: "smallint" })
  weekday: number;

  @Column({ name: "opens", type: "integer" })
  opens: number;

  @Column({ name: "closes", type: "integer" })
  closes: number;
}
