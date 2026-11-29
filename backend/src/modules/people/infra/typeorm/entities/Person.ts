import { Check, Column, Entity, Unique } from "typeorm";
import { EntityDefault } from "@/shared/infra/typeorm/entities/EntityDefault";
import { PersonKind } from "@/modules/people/domain/enums/PersonKind";
import type { Person as PersonModel } from "@/modules/people/domain/models/Person";

@Entity("people")
@Unique("UQ_people_document", ["document"])
@Check("CK_people_kind", `"kind" IN ('FISICA','JURIDICA')`)
export class Person extends EntityDefault implements PersonModel {
  @Column({ name: "kind", type: "varchar", length: 10, default: PersonKind.FISICA })
  kind: PersonKind;

  @Column({ name: "name", type: "varchar", length: 150 })
  name: string;

  @Column({ name: "trade_name", type: "varchar", length: 150, default: "" })
  tradeName: string;

  @Column({ name: "document", type: "varchar", length: 14, nullable: true })
  document: string | null;

  @Column({ name: "email", type: "varchar", length: 254, default: "" })
  email: string;

  @Column({ name: "phone", type: "varchar", length: 30, default: "" })
  phone: string;

  @Column({ name: "notes", type: "text", default: "" })
  notes: string;
}
