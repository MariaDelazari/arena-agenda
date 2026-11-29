import { Column, Entity, JoinColumn, OneToOne, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import type { Sponsor as SponsorModel } from "@/modules/sponsors/domain/models/Sponsor";

@Entity("sponsors")
@Unique("UQ_sponsors_person", ["personId"])
export class Sponsor extends EntityDefault implements SponsorModel {
  @Column({ name: "person_id", type: "uuid" })
  personId: string;

  @OneToOne(() => Person, { eager: true, onDelete: "CASCADE" })
  @JoinColumn({ name: "person_id" })
  person: Person;

  @Column({ name: "contribution", type: "text", default: "" })
  contribution: string;

  @Column({ name: "active", type: "boolean", default: true })
  active: boolean;
}
