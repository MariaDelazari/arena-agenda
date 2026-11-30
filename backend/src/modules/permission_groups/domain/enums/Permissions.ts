export enum Permissions {
  DASHBOARD_VISUALIZAR = "dashboard.visualizar",

  AGENDAMENTOS_GERENCIAR = "agendamentos.gerenciar",
  AGENDAMENTOS_FORA_DO_HORARIO = "agendamentos.fora_do_horario",

  GINASIOS_CRIAR = "ginasios.criar",
  GINASIOS_EDITAR = "ginasios.editar",
  GINASIOS_EXCLUIR = "ginasios.excluir",

  FUNCIONAMENTO_CONFIGURAR = "funcionamento.configurar",

  PESSOAS_VISUALIZAR = "pessoas.visualizar",

  FUNCIONARIOS_VISUALIZAR = "funcionarios.visualizar",
  FUNCIONARIOS_CRIAR = "funcionarios.criar",
  FUNCIONARIOS_EDITAR = "funcionarios.editar",

  CLIENTES_VISUALIZAR = "clientes.visualizar",
  CLIENTES_CRIAR = "clientes.criar",
  CLIENTES_EDITAR = "clientes.editar",
  CLIENTES_APROVAR = "clientes.aprovar",

  PATROCINADORES_VISUALIZAR = "patrocinadores.visualizar",
  PATROCINADORES_CRIAR = "patrocinadores.criar",
  PATROCINADORES_EDITAR = "patrocinadores.editar",
  PATROCINADORES_EXCLUIR = "patrocinadores.excluir",

  GRUPOS_PERMISSAO_VISUALIZAR = "grupos_permissao.visualizar",
  GRUPOS_PERMISSAO_GERENCIAR = "grupos_permissao.gerenciar",

  LOGS_VISUALIZAR = "logs.visualizar",
}

export const ALL_PERMISSIONS = Object.values(Permissions);
