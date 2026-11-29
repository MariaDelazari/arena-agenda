import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makePersonRepository } from "@/modules/people/infra/factories/makePersonRepository";
import { makeSavePersonService } from "@/modules/people/infra/factories/makePersonServices";
import { DeleteSponsorService } from "@/modules/sponsors/application/services/DeleteSponsorService";
import { FindSponsorByIdService } from "@/modules/sponsors/application/services/FindSponsorByIdService";
import { FindSponsorsService } from "@/modules/sponsors/application/services/FindSponsorsService";
import { SaveSponsorService } from "@/modules/sponsors/application/services/SaveSponsorService";
import { makeSponsorRepository } from "./makeSponsorRepository";

export function makeFindSponsorsService() {
  return new FindSponsorsService(makeSponsorRepository());
}

export function makeFindSponsorByIdService() {
  return new FindSponsorByIdService(makeSponsorRepository());
}

export function makeSaveSponsorService() {
  return new SaveSponsorService(makeSponsorRepository(), makeSavePersonService(), makeAuditEventRepository());
}

export function makeDeleteSponsorService() {
  return new DeleteSponsorService(makeSponsorRepository(), makePersonRepository(), makeAuditEventRepository());
}
