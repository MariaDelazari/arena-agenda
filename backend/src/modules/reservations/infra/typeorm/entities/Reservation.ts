import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import { Gym } from "@/modules/gyms/infra/typeorm/entities/Gym";
import { Client } from "@/modules/clients/infra/typeorm/entities/Client";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { Reservation as ReservationModel } from "@/modules/reservations/domain/models/Reservation";

@Entity("reservations")
@Index("IDX_reservations_gym_date", ["gymId", "date", "status"])
@Index("IDX_reservations_user", ["userId", "date"])
@Check("CK_reservations_kind", `"kind" IN ('BOOKING','BLOCK')`)
@Check("CK_reservations_status", `"status" IN ('CONFIRMED','CANCELLED')`)
@Check(
  "CK_reservations_grid",
  `"starts" >= 0 AND "ends" <= 1440 AND "starts" < "ends" AND "starts" % 30 = 0 AND "ends" % 30 = 0`,
)
export class Reservation extends EntityDefault implements ReservationModel {
  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "gym_id" })
  gym?: Gym;

  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @ManyToOne(() => User, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "user_id" })
  user?: User;

  @Column({ name: "client_id", type: "uuid", nullable: true })
  clientId: string | null;

  @ManyToOne(() => Client, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "client_id" })
  client?: Client;

  @Column({ name: "kind", type: "varchar", length: 10 })
  kind: ReservationKind;

  @Column({ name: "date", type: "date" })
  date: string;

  @Column({ name: "starts", type: "integer" })
  starts: number;

  @Column({ name: "ends", type: "integer" })
  ends: number;

  @Column({ name: "starts_at", type: "timestamptz" })
  startsAt: Date;

  @Column({ name: "ends_at", type: "timestamptz" })
  endsAt: Date;

  @Column({ name: "status", type: "varchar", length: 10, default: ReservationStatus.CONFIRMED })
  status: ReservationStatus.CONFIRMED | ReservationStatus.CANCELLED;

  @Column({ name: "title", type: "varchar", length: 120 })
  title: string;

  @Column({ name: "notes", type: "text", default: "" })
  notes: string;

  @Column({ name: "outside_hours", type: "boolean", default: false })
  outsideHours: boolean;
}
