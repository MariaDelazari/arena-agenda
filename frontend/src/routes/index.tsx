import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../contexts/AuthProvider";
import { AppLayout } from "../layout/AppLayout";
import { Agenda } from "../pages/Agenda/index";
import { CreateBloqueio } from "../pages/Bloqueios/create";
import { EditBloqueio } from "../pages/Bloqueios/edit";
import { Bloqueios } from "../pages/Bloqueios/index";
import { Cadastro } from "../pages/Cadastro";
import { Funcionamento } from "../pages/Funcionamento/index";
import { CreateGinasio } from "../pages/Ginasios/create";
import { EditGinasio } from "../pages/Ginasios/edit";
import { Ginasios } from "../pages/Ginasios/index";
import { Login } from "../pages/Login";
import { Perfil } from "../pages/Perfil";
import { CreateReserva } from "../pages/Reservas/create";
import { EditReserva } from "../pages/Reservas/edit";
import { Reservas } from "../pages/Reservas/index";
import { CreateUsuario } from "../pages/Usuarios/create";
import { EditUsuario } from "../pages/Usuarios/edit";
import { Usuarios } from "../pages/Usuarios/index";
import { VisaoGeral } from "../pages/VisaoGeral/index";
import { AdminRoute } from "./AdminRoute";
import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";

function Home() {
  const { isAdmin } = useAuth();
  return <Navigate to={isAdmin ? "/visao-geral" : "/agenda"} replace />;
}

export function Rotas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
        </Route>

        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/reservas" element={<Reservas />} />
            <Route path="/reservas/nova" element={<CreateReserva />} />
            <Route path="/reservas/:id/remarcar" element={<EditReserva />} />
            <Route path="/ginasios" element={<Ginasios />} />
            <Route path="/perfil" element={<Perfil />} />

            <Route element={<AdminRoute />}>
              <Route path="/visao-geral" element={<VisaoGeral />} />
              <Route path="/ginasios/novo" element={<CreateGinasio />} />
              <Route path="/ginasios/:id/editar" element={<EditGinasio />} />
              <Route path="/funcionamento" element={<Funcionamento />} />
              <Route path="/bloqueios" element={<Bloqueios />} />
              <Route path="/bloqueios/novo" element={<CreateBloqueio />} />
              <Route path="/bloqueios/:id/editar" element={<EditBloqueio />} />
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="/usuarios/novo" element={<CreateUsuario />} />
              <Route path="/usuarios/:id/editar" element={<EditUsuario />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
