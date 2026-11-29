import { PersonViewModel } from "@/modules/people/infra/http/viewModels/PersonViewModel";
import type { Sponsor } from "@/modules/sponsors/domain/models/Sponsor";

export class SponsorViewModel {
  static toHTTP(sponsor: Sponsor) {
    return { id: sponsor.id, person: PersonViewModel.toHTTP(sponsor.person), contribution: sponsor.contribution, active: sponsor.active };
  }

  static toHTTPList(sponsors: Sponsor[], meta: { page: number; limit: number; total: number }) {
    return { data: sponsors.map(SponsorViewModel.toHTTP), meta };
  }
}
