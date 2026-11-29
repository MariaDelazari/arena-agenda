import { Navigate, Outlet } from "react-router-dom";
import type { Permissao } from "../constants/permissions";
import { useAuth } from "../contexts/AuthProvider";

export function RequirePermission({ permission }: { permission: Permissao }) {
  const { can } = useAuth();

  return can(permission) ? <Outlet /> : <Navigate to="/" replace />;
}
