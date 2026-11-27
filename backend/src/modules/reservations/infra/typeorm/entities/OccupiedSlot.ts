import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Gym } from "../../../../gyms/infra/typeorm/entities/Gym";
import type { OccupiedSlot as OccupiedSlotModel } from "../../../domain/models/OccupiedSlot";
import { Reservation } from "./Reservation";

/**
 * A chave primária (ginásio, data, minuto) impede que dois registros ocupem
 * o mesmo bloco de 30 minutos, mesmo com requisições simultâneas.
 */
@Entity("occupied_slots")
@Check("CK_occupied_slots_grid", `"minute" >= 0 AND "minute" < 1440 AND "minute" % 30 = 0`)
export class OccupiedSlot implements OccupiedSlotModel {
  @PrimaryColumn({ name: "gym_id", type: "uuid", primaryKeyConstraintName: "PK_occupied_slots" })
  gymId: string;

  @PrimaryColumn({ name: "date", type: "date", primaryKeyConstraintName: "PK_occupied_slots" })
  date: string;

  @PrimaryColumn({ name: "minute", type: "integer", primaryKeyConstraintName: "PK_occupied_slots" })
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
