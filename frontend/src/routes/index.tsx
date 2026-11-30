import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PERMISSOES } from "../constants/permissions";
import { useAuth } from "../contexts/AuthProvider";
import { AppLayout } from "../layout/AppLayout";
import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";
import { RequirePermission } from "./RequirePermission";

const CreateReserva = lazy(() => import("../pages/Agendamentos/create").then((module) => ({ default: module.CreateReserva })));
const EditReserva = lazy(() => import("../pages/Agendamentos/edit").then((module) => ({ default: module.EditReserva })));
const Agendamentos = lazy(() => import("../pages/Agendamentos/index").then((module) => ({ default: module.Agendamentos })));
const Cadastro = lazy(() => import("../pages/Cadastro").then((module) => ({ default: module.Cadastro })));
const CreateCliente = lazy(() => import("../pages/Clientes/create").then((module) => ({ default: module.CreateCliente })));
const EditCliente = lazy(() => import("../pages/Clientes/edit").then((module) => ({ default: module.EditCliente })));
const Clientes = lazy(() => import("../pages/Clientes/index").then((module) => ({ default: module.Clientes })));
const Dashboard = lazy(() => import("../pages/Dashboard/index").then((module) => ({ default: module.Dashboard })));
const EsqueciSenha = lazy(() => import("../pages/EsqueciSenha").then((module) => ({ default: module.EsqueciSenha })));
const Funcionamento = lazy(() => import("../pages/Funcionamento/index").then((module) => ({ default: module.Funcionamento })));
const CreateFuncionario = lazy(() => import("../pages/Funcionarios/create").then((module) => ({ default: module.CreateFuncionario })));
const EditFuncionario = lazy(() => import("../pages/Funcionarios/edit").then((module) => ({ default: module.EditFuncionario })));
const Funcionarios = lazy(() => import("../pages/Funcionarios/index").then((module) => ({ default: module.Funcionarios })));
const CreateGinasio = lazy(() => import("../pages/Ginasios/create").then((module) => ({ default: module.CreateGinasio })));
const EditGinasio = lazy(() => import("../pages/Ginasios/edit").then((module) => ({ default: module.EditGinasio })));
const Ginasios = lazy(() => import("../pages/Ginasios/index").then((module) => ({ default: module.Ginasios })));
const CreateGrupoPermissao = lazy(() => import("../pages/GruposPermissao/create").then((module) => ({ default: module.CreateGrupoPermissao })));
const EditGrupoPermissao = lazy(() => import("../pages/GruposPermissao/edit").then((module) => ({ default: module.EditGrupoPermissao })));
const GruposPermissao = lazy(() => import("../pages/GruposPermissao/index").then((module) => ({ default: module.GruposPermissao })));
const Login = lazy(() => import("../pages/Login").then((module) => ({ default: module.Login })));
const Logs = lazy(() => import("../pages/Logs/index").then((module) => ({ default: module.Logs })));
const CreatePatrocinador = lazy(() => import("../pages/Patrocinadores/create").then((module) => ({ default: module.CreatePatrocinador })));
const EditPatrocinador = lazy(() => import("../pages/Patrocinadores/edit").then((module) => ({ default: module.EditPatrocinador })));
const Patrocinadores = lazy(() => import("../pages/Patrocinadores/index").then((module) => ({ default: module.Patrocinadores })));
const Perfil = lazy(() => import("../pages/Perfil").then((module) => ({ default: module.Perfil })));
const Pessoas = lazy(() => import("../pages/Pessoas/index").then((module) => ({ default: module.Pessoas })));
const RedefinirSenha = lazy(() => import("../pages/RedefinirSenha").then((module) => ({ default: module.RedefinirSenha })));

function Home() {
  const { can } = useAuth();
  return <Navigate to={can(PERMISSOES.DASHBOARD_VISUALIZAR) ? "/dashboard" : "/agendamentos"} replace />;
}

export function Rotas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        </Route>

        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="/agendamentos" element={<Agendamentos />} />
            <Route path="/agendamentos/novo" element={<CreateReserva />} />
            <Route path="/agendamentos/:id/editar" element={<EditReserva />} />
            <Route path="/ginasios" element={<Ginasios />} />
            <Route path="/perfil" element={<Perfil />} />

            <Route element={<RequirePermission permission={PERMISSOES.DASHBOARD_VISUALIZAR} />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.GINASIOS_CRIAR} />}>
              <Route path="/ginasios/novo" element={<CreateGinasio />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.GINASIOS_EDITAR} />}>
              <Route path="/ginasios/:id/editar" element={<EditGinasio />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.FUNCIONAMENTO_CONFIGURAR} />}>
              <Route path="/funcionamento" element={<Funcionamento />} />
            </Route>

            <Route element={<RequirePermission permission={PERMISSOES.PESSOAS_VISUALIZAR} />}>
              <Route path="/pessoas" element={<Pessoas />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.FUNCIONARIOS_VISUALIZAR} />}>
              <Route path="/funcionarios" element={<Funcionarios />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.FUNCIONARIOS_CRIAR} />}>
              <Route path="/funcionarios/novo" element={<CreateFuncionario />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.FUNCIONARIOS_EDITAR} />}>
              <Route path="/funcionarios/:id/editar" element={<EditFuncionario />} />
            </Route>

            <Route element={<RequirePermission permission={PERMISSOES.CLIENTES_VISUALIZAR} />}>
              <Route path="/clientes" element={<Clientes />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.CLIENTES_CRIAR} />}>
              <Route path="/clientes/novo" element={<CreateCliente />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.CLIENTES_EDITAR} />}>
              <Route path="/clientes/:id/editar" element={<EditCliente />} />
            </Route>

            <Route element={<RequirePermission permission={PERMISSOES.PATROCINADORES_VISUALIZAR} />}>
              <Route path="/patrocinadores" element={<Patrocinadores />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.PATROCINADORES_CRIAR} />}>
              <Route path="/patrocinadores/novo" element={<CreatePatrocinador />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.PATROCINADORES_EDITAR} />}>
              <Route path="/patrocinadores/:id/editar" element={<EditPatrocinador />} />
            </Route>

            <Route element={<RequirePermission permission={PERMISSOES.GRUPOS_PERMISSAO_VISUALIZAR} />}>
              <Route path="/grupos-permissao" element={<GruposPermissao />} />
            </Route>
            <Route element={<RequirePermission permission={PERMISSOES.GRUPOS_PERMISSAO_GERENCIAR} />}>
              <Route path="/grupos-permissao/novo" element={<CreateGrupoPermissao />} />
              <Route path="/grupos-permissao/:id/editar" element={<EditGrupoPermissao />} />
            </Route>

            <Route element={<RequirePermission permission={PERMISSOES.LOGS_VISUALIZAR} />}>
              <Route path="/logs" element={<Logs />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
