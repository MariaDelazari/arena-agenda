import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import type { Sponsor } from "@/modules/sponsors/domain/models/Sponsor";
import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";
import type { ISponsorDto } from "../dto/ISponsorDto";

export class SaveSponsorService {
  constructor(
    private readonly sponsorRepository: ISponsorRepository,
    private readonly savePerson: SavePersonService,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actor, id, data }: { actor: Express.Request["user"]; id?: string; data: ISponsorDto }): Promise<{ sponsor: Sponsor }> {
    const sponsor = await this.sponsorRepository.runInTransaction(async (manager) => {
      const current = id ? await this.sponsorRepository.findById(id, manager) : null;
      if (id && !current) throw new AppError("Patrocinador não encontrado.", 404);

      const person = await this.savePerson.execute({ actor, data: data.person, personId: current?.personId }, manager);
      const existing = await this.sponsorRepository.findByPersonId(person.id, manager);
      if (existing && existing.id !== id) throw new AppError("Esta pessoa já está cadastrada como patrocinador.", 409);

      const saved = current
        ? await this.sponsorRepository.save(Object.assign(current, { person, contribution: data.contribution, active: data.active }), manager)
        : await this.sponsorRepository.create({ personId: person.id, contribution: data.contribution, active: data.active }, manager);

      await this.auditEventRepository.create(
        { actorId: actor.id, entityType: "person", entityId: person.id, action: current ? "SPONSOR_UPDATED" : "SPONSOR_CREATED" },
        manager,
      );
      return saved;
    });

    return { sponsor };
  }
}
