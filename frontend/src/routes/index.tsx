import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PERMISSOES } from "../constants/permissions";
import { useAuth } from "../contexts/AuthProvider";
import { AppLayout } from "../layout/AppLayout";
import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";
import { lazyPage } from "./lazyPage";
import { RequirePermission } from "./RequirePermission";

const CreateReserva = lazyPage(() => import("../pages/Agendamentos/create"), "CreateReserva");
const EditReserva = lazyPage(() => import("../pages/Agendamentos/edit"), "EditReserva");
const Agendamentos = lazyPage(() => import("../pages/Agendamentos/index"), "Agendamentos");
const Cadastro = lazyPage(() => import("../pages/Cadastro"), "Cadastro");
const CreateCliente = lazyPage(() => import("../pages/Clientes/create"), "CreateCliente");
const EditCliente = lazyPage(() => import("../pages/Clientes/edit"), "EditCliente");
const Clientes = lazyPage(() => import("../pages/Clientes/index"), "Clientes");
const Dashboard = lazyPage(() => import("../pages/Dashboard/index"), "Dashboard");
const EsqueciSenha = lazyPage(() => import("../pages/EsqueciSenha"), "EsqueciSenha");
const Funcionamento = lazyPage(() => import("../pages/Funcionamento/index"), "Funcionamento");
const CreateFuncionario = lazyPage(() => import("../pages/Funcionarios/create"), "CreateFuncionario");
const EditFuncionario = lazyPage(() => import("../pages/Funcionarios/edit"), "EditFuncionario");
const Funcionarios = lazyPage(() => import("../pages/Funcionarios/index"), "Funcionarios");
const CreateGinasio = lazyPage(() => import("../pages/Ginasios/create"), "CreateGinasio");
const EditGinasio = lazyPage(() => import("../pages/Ginasios/edit"), "EditGinasio");
const Ginasios = lazyPage(() => import("../pages/Ginasios/index"), "Ginasios");
const CreateGrupoPermissao = lazyPage(() => import("../pages/GruposPermissao/create"), "CreateGrupoPermissao");
const EditGrupoPermissao = lazyPage(() => import("../pages/GruposPermissao/edit"), "EditGrupoPermissao");
const GruposPermissao = lazyPage(() => import("../pages/GruposPermissao/index"), "GruposPermissao");
const Login = lazyPage(() => import("../pages/Login"), "Login");
const Logs = lazyPage(() => import("../pages/Logs/index"), "Logs");
const CreatePatrocinador = lazyPage(() => import("../pages/Patrocinadores/create"), "CreatePatrocinador");
const EditPatrocinador = lazyPage(() => import("../pages/Patrocinadores/edit"), "EditPatrocinador");
const Patrocinadores = lazyPage(() => import("../pages/Patrocinadores/index"), "Patrocinadores");
const Perfil = lazyPage(() => import("../pages/Perfil"), "Perfil");
const Pessoas = lazyPage(() => import("../pages/Pessoas/index"), "Pessoas");
const RedefinirSenha = lazyPage(() => import("../pages/RedefinirSenha"), "RedefinirSenha");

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
