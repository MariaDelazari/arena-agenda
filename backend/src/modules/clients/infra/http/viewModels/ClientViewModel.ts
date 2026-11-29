import type { Client } from "@/modules/clients/domain/models/Client";
import { PersonViewModel } from "@/modules/people/infra/http/viewModels/PersonViewModel";

export class ClientViewModel {
  static toHTTP(client: Client) {
    return {
      id: client.id,
      person: PersonViewModel.toHTTP(client.person),
      team: client.team,
      status: client.status,
      active: client.active,
      login: client.user ? { email: client.user.email, active: client.user.active } : null,
    };
  }

  static toHTTPList(clients: Client[], meta: { page: number; limit: number; total: number }) {
    return { data: clients.map(ClientViewModel.toHTTP), meta };
  }
}
