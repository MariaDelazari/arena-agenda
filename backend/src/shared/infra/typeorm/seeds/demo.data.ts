import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";

export const DEMO_PASSWORD = "Arena@2026";

const weekdays = [1, 2, 3, 4, 5];
const everyDay = [0, 1, 2, 3, 4, 5, 6];
const hour = (value: number) => value * 60;
const open = (days: number[], from: number, to: number) => days.map((weekday) => ({ weekday, opens: hour(from), closes: hour(to) }));

export const groups = [
  {
    name: "Recepção",
    description: "Atende o público, agenda horários e aprova cadastros.",
    permissions: [
      Permissions.DASHBOARD_VISUALIZAR,
      Permissions.AGENDAMENTOS_GERENCIAR,
      Permissions.PESSOAS_VISUALIZAR,
      Permissions.CLIENTES_VISUALIZAR,
      Permissions.CLIENTES_CRIAR,
      Permissions.CLIENTES_EDITAR,
      Permissions.CLIENTES_APROVAR,
    ],
  },
  {
    name: "Manutenção",
    description: "Cuida dos ginásios, do funcionamento e dos bloqueios.",
    permissions: [Permissions.GINASIOS_EDITAR, Permissions.FUNCIONAMENTO_CONFIGURAR],
  },
];

export const employees = [
  { name: "Carla Souza", email: "carla@exemplo.com", phone: "(44) 99901-0001", group: "Recepção" },
  { name: "João Lima", email: "joao@exemplo.com", phone: "(44) 99901-0002", group: "Manutenção" },
];

export const clients = [
  { name: "Ana Pereira", email: "ana@exemplo.com", phone: "(44) 99902-0001", team: "", login: true, pending: false },
  { name: "Lucas Martins", email: "lucas@exemplo.com", phone: "(44) 99902-0002", team: "Águias do Futsal", login: false, pending: false },
  { name: "Pedro Santos", email: "pedro@exemplo.com", phone: "(44) 99902-0003", team: "", login: true, pending: true },
];

export const sponsors = [{ name: "Mercado Bom Preço", email: "contato@bompreco.exemplo.com", contribution: "Doação das redes de vôlei." }];

export const gyms = [
  {
    name: "Ginásio Municipal",
    description: "Quadra coberta com piso de madeira e placar eletrônico.",
    address: "Av. Brasil, 1000 — Perobal/PR",
    capacity: 200,
    sports: ["Basquete", "Vôlei", "Futsal"],
    resources: ["Vestiários", "Arquibancada"],
    durations: [60, 90, 120],
    hours: [...open(weekdays, 7, 12), ...open(weekdays, 13, 22), ...open([0, 6], 8, 18)],
  },
  {
    name: "Quadra do Bairro",
    description: "Quadra descoberta com iluminação noturna.",
    address: "Rua das Palmeiras, 250 — Perobal/PR",
    capacity: 80,
    sports: ["Futsal", "Handebol"],
    resources: ["Iluminação noturna"],
    durations: [60, 90],
    hours: open(everyDay, 8, 23),
  },
  {
    name: "Arena de Areia",
    description: "Duas redes oficiais em areia tratada.",
    address: "Av. das Flores, 50 — Perobal/PR",
    capacity: 30,
    sports: ["Vôlei de praia", "Futevôlei"],
    resources: ["Duchas"],
    durations: [60, 120],
    hours: open([0, 2, 3, 4, 5, 6], 6, 19),
  },
];

export const bookings = [
  { gym: "Ginásio Municipal", inDays: 2, start: "09:00", duration: 90, title: "Treino de basquete", client: "Ana Pereira" },
  { gym: "Ginásio Municipal", inDays: 3, start: "19:00", duration: 60, title: "Aula de vôlei", client: null },
  { gym: "Quadra do Bairro", inDays: 2, start: "20:00", duration: 60, title: "Futsal dos amigos", client: "Lucas Martins" },
  { gym: "Quadra do Bairro", inDays: 4, start: "18:30", duration: 90, title: "Campeonato de handebol", client: null },
  { gym: "Arena de Areia", inDays: 5, start: "09:00", duration: 120, title: "Torneio de vôlei de praia", client: "Ana Pereira" },
];

export const blocks = [{ gym: "Ginásio Municipal", inDays: 6, start: "14:00", end: "17:00", title: "Manutenção do piso" }];

export const closures = [{ gym: "Quadra do Bairro", inDays: 14, reason: "Feriado municipal" }];
