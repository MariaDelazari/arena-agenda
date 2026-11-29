import { Column, Entity, JoinColumn, OneToOne, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import type { Client as ClientModel } from "@/modules/clients/domain/models/Client";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import type { User } from "@/modules/users/infra/typeorm/entities/User";

@Entity("clients")
@Unique("UQ_clients_person", ["personId"])
export class Client extends EntityDefault implements ClientModel {
  @Column({ name: "person_id", type: "uuid" })
  personId: string;

  @OneToOne(() => Person, { eager: true, onDelete: "CASCADE" })
  @JoinColumn({ name: "person_id" })
  person: Person;

  @Column({ name: "team", type: "varchar", length: 120, default: "" })
  team: string;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;

  user?: User;
}
