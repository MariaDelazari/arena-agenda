import { Permissions } from "./Permissions";

export const permissionsGroups = [
  {
    key: "dashboard",
    name: "Dashboard",
    permissions: [{ key: Permissions.DASHBOARD_VISUALIZAR, name: "Visualizar o dashboard" }],
  },
  {
    key: "agendamentos",
    name: "Agendamentos",
    permissions: [
      { key: Permissions.AGENDAMENTOS_GERENCIAR, name: "Ver, remarcar e cancelar reservas de todos" },
      { key: Permissions.AGENDAMENTOS_FORA_DO_HORARIO, name: "Reservar fora do horário de funcionamento" },
    ],
  },
  {
    key: "ginasios",
    name: "Ginásios",
    permissions: [
      { key: Permissions.GINASIOS_CRIAR, name: "Cadastrar ginásios" },
      { key: Permissions.GINASIOS_EDITAR, name: "Editar e inativar ginásios" },
      { key: Permissions.GINASIOS_EXCLUIR, name: "Excluir ginásios" },
    ],
  },
  {
    key: "funcionamento",
    name: "Funcionamento",
    permissions: [{ key: Permissions.FUNCIONAMENTO_CONFIGURAR, name: "Configurar jornada, exceções e bloqueios" }],
  },
  {
    key: "pessoas",
    name: "Pessoas",
    permissions: [{ key: Permissions.PESSOAS_VISUALIZAR, name: "Ver o cadastro geral de pessoas" }],
  },
  {
    key: "funcionarios",
    name: "Funcionários",
    permissions: [
      { key: Permissions.FUNCIONARIOS_VISUALIZAR, name: "Listar funcionários" },
      { key: Permissions.FUNCIONARIOS_CRIAR, name: "Cadastrar funcionários" },
      { key: Permissions.FUNCIONARIOS_EDITAR, name: "Editar e desativar funcionários" },
    ],
  },
  {
    key: "clientes",
    name: "Clientes",
    permissions: [
      { key: Permissions.CLIENTES_VISUALIZAR, name: "Listar clientes" },
      { key: Permissions.CLIENTES_CRIAR, name: "Cadastrar clientes" },
      { key: Permissions.CLIENTES_EDITAR, name: "Editar e desativar clientes" },
      { key: Permissions.CLIENTES_APROVAR, name: "Aprovar cadastros feitos pelo site" },
    ],
  },
  {
    key: "patrocinadores",
    name: "Patrocinadores",
    permissions: [
      { key: Permissions.PATROCINADORES_VISUALIZAR, name: "Listar patrocinadores" },
      { key: Permissions.PATROCINADORES_CRIAR, name: "Cadastrar patrocinadores" },
      { key: Permissions.PATROCINADORES_EDITAR, name: "Editar patrocinadores" },
      { key: Permissions.PATROCINADORES_EXCLUIR, name: "Excluir patrocinadores" },
    ],
  },
  {
    key: "grupos_permissao",
    name: "Grupos de permissão",
    permissions: [
      { key: Permissions.GRUPOS_PERMISSAO_VISUALIZAR, name: "Listar grupos de permissão" },
      { key: Permissions.GRUPOS_PERMISSAO_GERENCIAR, name: "Cadastrar, editar e excluir grupos" },
    ],
  },
  {
    key: "logs",
    name: "Logs",
    permissions: [{ key: Permissions.LOGS_VISUALIZAR, name: "Ver os logs de requisições" }],
  },
];
