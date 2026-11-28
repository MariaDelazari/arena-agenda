import { Ban, CalendarCheck, type LucideIcon, Users, Warehouse } from "lucide-react";
import type { Dashboard } from "../../../types";

export const metricCardsConfig: { key: keyof Dashboard["counts"]; label: string; icon: LucideIcon }[] = [
  { key: "gyms", label: "Ginásios ativos", icon: Warehouse },
  { key: "bookings", label: "Reservas futuras", icon: CalendarCheck },
  { key: "blocks", label: "Bloqueios futuros", icon: Ban },
  { key: "users", label: "Usuários ativos", icon: Users },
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
