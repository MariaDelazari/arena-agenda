import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { TimestampedEntity } from "../../../shared/infra/typeorm/entities/TimestampedEntity";
import { Gym } from "../../gyms/entities/Gym";
import { User } from "../../users/entities/User";

/** BOOKING é a reserva de um usuário; BLOCK é o bloqueio administrativo de um horário. */
export type ReservationKind = "BOOKING" | "BLOCK";
export type ReservationStatus = "CONFIRMED" | "CANCELLED";

@Entity("reservations")
@Index("IDX_reservations_gym_date", ["gymId", "date", "status"])
@Index("IDX_reservations_user", ["userId", "date"])
@Check("CK_reservations_kind", `"kind" IN ('BOOKING','BLOCK')`)
@Check("CK_reservations_status", `"status" IN ('CONFIRMED','CANCELLED')`)
@Check(
  "CK_reservations_grid",
  `"starts" >= 0 AND "ends" <= 1440 AND "starts" < "ends" AND "starts" % 30 = 0 AND "ends" % 30 = 0`,
)
export class Reservation extends TimestampedEntity {
  @Column({ name: "gym_id", type: "uuid" })
  gymId: string;

  @ManyToOne(() => Gym, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @ManyToOne(() => User, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "varchar", length: 10 })
  kind: ReservationKind;

  /** Data local do ginásio (YYYY-MM-DD). */
  @Column({ type: "date" })
  date: string;

  /** Início e término em minutos desde 00:00 da data local; 1440 representa 24:00. */
  @Column({ type: "integer" })
  starts: number;

  @Column({ type: "integer" })
  ends: number;

  /** Instantes absolutos, usados para antecedência e para separar reservas futuras e concluídas. */
  @Column({ name: "starts_at", type: "timestamptz" })
  startsAt: Date;

  @Column({ name: "ends_at", type: "timestamptz" })
  endsAt: Date;

  @Column({ type: "varchar", length: 10, default: "CONFIRMED" })
  status: ReservationStatus;

  @Column({ type: "varchar", length: 120 })
  title: string;

  @Column({ type: "text", default: "" })
  notes: string;
}
