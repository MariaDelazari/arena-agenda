import { Navigate, Outlet } from "react-router-dom";
import { Loading } from "../components/Loading";
import { useAuth } from "../contexts/AuthProvider";

export function PrivateRoute() {
  const { user } = useAuth();

  if (user === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loading text="Carregando…" />
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
