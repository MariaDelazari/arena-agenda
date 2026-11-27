import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Gym } from "../../gyms/entities/Gym";
import { Reservation } from "./Reservation";

/**
 * Cada bloco de 30 minutos ocupado por uma reserva ou bloqueio confirmado.
 * A chave primária (ginásio, data, minuto) impede que dois registros ocupem
 * o mesmo bloco, mesmo com requisições simultâneas.
 */
@Entity("occupied_slots")
@Check("CK_occupied_slots_grid", `"minute" >= 0 AND "minute" < 1440 AND "minute" % 30 = 0`)
export class OccupiedSlot {
  @PrimaryColumn({ name: "gym_id", type: "uuid", primaryKeyConstraintName: "PK_occupied_slots" })
  gymId: string;

  @PrimaryColumn({ type: "date", primaryKeyConstraintName: "PK_occupied_slots" })
  date: string;

  @PrimaryColumn({ type: "integer", primaryKeyConstraintName: "PK_occupied_slots" })
  minute: number;

  @Index("IDX_occupied_slots_reservation")
  @Column({ name: "reservation_id", type: "uuid" })
  reservationId: string;

  @ManyToOne(() => Gym, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "gym_id" })
  gym: Gym;

  @ManyToOne(() => Reservation, { onDelete: "CASCADE" })
  @JoinColumn({ name: "reservation_id" })
  reservation: Reservation;
}
