import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";
import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";

export class DeleteSponsorService {
  constructor(
    private readonly sponsorRepository: ISponsorRepository,
    private readonly personRepository: IPersonRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actorId, id }: { actorId: string; id: string }): Promise<void> {
    await this.sponsorRepository.runInTransaction(async (manager) => {
      const sponsor = await this.sponsorRepository.findById(id, manager);
      if (!sponsor) throw new AppError("Patrocinador não encontrado.", 404);
      await this.sponsorRepository.delete(id, manager);
      await this.personRepository.deleteIfWithoutRoles(sponsor.personId, manager);
      await this.auditEventRepository.create(
        { actorId, entityType: "person", entityId: sponsor.personId, action: "SPONSOR_DELETED", details: { name: sponsor.person.name } },
        manager,
      );
    });
  }
}
