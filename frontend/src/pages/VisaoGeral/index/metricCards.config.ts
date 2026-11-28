import { CalendarCheck2, ShieldCheck, Users, Warehouse } from "lucide-react";
import type { Dashboard } from "../../../types";

export const metricCardsConfig: { key: keyof Dashboard["counts"]; label: string; icon: typeof Users }[] = [
  { key: "gyms", label: "Ginásios ativos", icon: Warehouse },
  { key: "bookings", label: "Reservas em andamento ou futuras", icon: CalendarCheck2 },
  { key: "users", label: "Usuários ativos", icon: Users },
  { key: "blocks", label: "Bloqueios em andamento ou futuros", icon: ShieldCheck },
];

export const actionLabel: Record<string, string> = {
  REGISTER: "Cadastro de conta",
  CREATED: "Novo registro",
  UPDATED: "Registro atualizado",
  HOURS_UPDATED: "Funcionamento atualizado",
  EXCEPTION_SAVED: "Exceção de funcionamento",
  EXCEPTION_DELETED: "Exceção removida",
  CANCELLED: "Agendamento cancelado",
  PROFILE_UPDATED: "Perfil atualizado",
  ACCESS_UPDATED: "Permissões alteradas",
  PASSWORD_CHANGED: "Senha alterada",
  DELETED: "Registro excluído",
};
