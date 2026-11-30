const SENSITIVE_KEYS = ["password", "senha", "token", "secret", "cookie", "authorization"];
const MAX_DEPTH = 6;
const MAX_ITEMS = 50;
const MAX_TEXT = 1000;

const MODULES: Record<string, string> = {
  auth: "autenticacao",
  users: "usuarios",
  gyms: "ginasios",
  bookings: "agendamentos",
  blocks: "bloqueios",
  people: "pessoas",
  employees: "funcionarios",
  clients: "clientes",
  sponsors: "patrocinadores",
  "permission-groups": "grupos_permissao",
  logs: "logs",
};

const AUTH_ACTIONS: Record<string, string> = {
  "/auth/login": "entrar",
  "/auth/logout": "sair",
  "/auth/register": "cadastrar_conta",
  "/auth/forgot-password": "pedir_redefinicao",
  "/auth/reset-password": "redefinir_senha",
};

const SUFFIX_ACTIONS: [RegExp, string][] = [
  [/\/cancel$/, "cancelar"],
  [/\/approve$/, "aprovar"],
  [/\/reject$/, "recusar"],
  [/\/password$/, "trocar_senha"],
];

export function truncate(value: string, limit: number): string {
  return value.length > limit ? `${value.slice(0, limit - 3)}...` : value;
}

export function sanitize(value: unknown, depth = 0): unknown {
  if (depth >= MAX_DEPTH) return "[LIMITE]";
  if (typeof value === "string") return truncate(value, MAX_TEXT);
  if (value === null || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.slice(0, MAX_ITEMS).map((item) => sanitize(item, depth + 1));
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .slice(0, MAX_ITEMS)
        .map(([key, item]) => [key, SENSITIVE_KEYS.some((sensitive) => key.toLowerCase().includes(sensitive)) ? "[OCULTO]" : sanitize(item, depth + 1)]),
    );
  }
  return String(value);
}

export function isKnownRoute(route: string): boolean {
  const segment = route.split("/").filter(Boolean)[0];
  return Boolean(segment && segment in MODULES);
}

export function moduleOf(route: string): string {
  const segment = route.split("/").filter(Boolean)[0];
  return segment ? (MODULES[segment] ?? segment) : "sistema";
}

export function actionOf(method: string, route: string): string {
  const path = route.replace(/\/+$/, "");
  if (AUTH_ACTIONS[path]) return AUTH_ACTIONS[path];
  const suffix = SUFFIX_ACTIONS.find(([pattern]) => pattern.test(path));
  if (suffix) return suffix[1];
  if (method === "POST") return "criar";
  if (method === "PUT" || method === "PATCH") return "editar";
  if (method === "DELETE") return "excluir";
  return method.toLowerCase();
}
