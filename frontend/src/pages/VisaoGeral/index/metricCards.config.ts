import type { Dashboard } from "../../../types";

export const metricCardsConfig: { key: keyof Dashboard["counts"]; label: string }[] = [
  { key: "gyms", label: "Ginásios ativos" },
  { key: "bookings", label: "Reservas futuras" },
  { key: "blocks", label: "Bloqueios futuros" },
  { key: "users", label: "Usuários ativos" },
];

export const actionLabel: Record<string, string> = {
  REGISTER: "Cadastro de conta",
  CREATED: "Cadastro",
  UPDATED: "Alteração",
  HOURS_UPDATED: "Funcionamento alterado",
  EXCEPTION_SAVED: "Exceção de data",
  EXCEPTION_DELETED: "Exceção removida",
  CANCELLED: "Cancelamento",
  PROFILE_UPDATED: "Perfil atualizado",
  ACCESS_UPDATED: "Acesso alterado",
  PASSWORD_CHANGED: "Senha alterada",
  DELETED: "Exclusão",
};

export const entityLabel: Record<string, string> = {
  user: "Usuário",
  gym: "Ginásio",
  reservation: "Reserva",
};
