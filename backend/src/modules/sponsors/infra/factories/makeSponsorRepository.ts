import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";
import { TypeOrmSponsorRepository } from "../typeorm/repositories/TypeOrmSponsorRepository";

export function makeSponsorRepository(): ISponsorRepository {
  return new TypeOrmSponsorRepository();
}
