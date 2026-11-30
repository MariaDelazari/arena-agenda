import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PERMISSOES } from "../constants/permissions";
import { useAuth } from "../contexts/AuthProvider";
import { AppLayout } from "../layout/AppLayout";
import { CreateReserva } from "../pages/Agendamentos/create";
import { EditReserva } from "../pages/Agendamentos/edit";
import { Agendamentos } from "../pages/Agendamentos/index";
import { Cadastro } from "../pages/Cadastro";
import { CreateCliente } from "../pages/Clientes/create";
import { EditCliente } from "../pages/Clientes/edit";
import { Clientes } from "../pages/Clientes/index";
import { Dashboard } from "../pages/Dashboard/index";
import { EsqueciSenha } from "../pages/EsqueciSenha";
import { Funcionamento } from "../pages/Funcionamento/index";
import { CreateFuncionario } from "../pages/Funcionarios/create";
import { EditFuncionario } from "../pages/Funcionarios/edit";
import { Funcionarios } from "../pages/Funcionarios/index";
import { CreateGinasio } from "../pages/Ginasios/create";
import { EditGinasio } from "../pages/Ginasios/edit";
import { Ginasios } from "../pages/Ginasios/index";
import { CreateGrupoPermissao } from "../pages/GruposPermissao/create";
import { EditGrupoPermissao } from "../pages/GruposPermissao/edit";
import { GruposPermissao } from "../pages/GruposPermissao/index";
import { Login } from "../pages/Login";
import { Logs } from "../pages/Logs/index";
import { CreatePatrocinador } from "../pages/Patrocinadores/create";
import { EditPatrocinador } from "../pages/Patrocinadores/edit";
import { Patrocinadores } from "../pages/Patrocinadores/index";
import { Perfil } from "../pages/Perfil";
import { Pessoas } from "../pages/Pessoas/index";
import { RedefinirSenha } from "../pages/RedefinirSenha";
import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";
import { RequirePermission } from "./RequirePermission";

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
