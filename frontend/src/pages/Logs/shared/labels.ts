import type { BadgeTone } from "../../../components/Badge";

const moduleNames: Record<string, string> = {
  autenticacao: "Autenticação",
  usuarios: "Usuários",
  ginasios: "Ginásios",
  agendamentos: "Agendamentos",
  bloqueios: "Bloqueios",
  pessoas: "Pessoas",
  funcionarios: "Funcionários",
  clientes: "Clientes",
  patrocinadores: "Patrocinadores",
  grupos_permissao: "Grupos de permissão",
};

const actionNames: Record<string, string> = {
  entrar: "Entrar",
  sair: "Sair",
  cadastrar_conta: "Criar conta",
  pedir_redefinicao: "Pedir redefinição de senha",
  redefinir_senha: "Redefinir senha",
  trocar_senha: "Trocar senha",
  criar: "Criar",
  editar: "Editar",
  excluir: "Excluir",
  cancelar: "Cancelar",
  aprovar: "Aprovar",
  recusar: "Recusar",
};

export const methodTones: Record<string, BadgeTone> = { POST: "success", PUT: "info", PATCH: "info", DELETE: "danger" };

export const methodOptions = ["POST", "PUT", "PATCH", "DELETE"];

export function moduleLabel(module: string): string {
  return moduleNames[module] ?? module;
}

export function actionLabel(action: string): string {
  return actionNames[action] ?? action.replaceAll("_", " ");
}

export function statusLabel(statusCode: number, success: boolean): string {
  return `${statusCode} · ${success ? "Sucesso" : "Falha"}`;
}
