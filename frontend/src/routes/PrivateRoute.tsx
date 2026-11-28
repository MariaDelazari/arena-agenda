import { Navigate, Outlet } from "react-router-dom";
import { CourtMark } from "../components/CourtMark";
import { Loading } from "../components/Loading";
import { useAuth } from "../contexts/AuthProvider";

export function PrivateRoute() {
  const { user } = useAuth();

  if (user === undefined) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center">
        <span className="inline-flex h-[70px] w-[65px] items-center justify-center rounded-[9px] bg-forest text-lime">
          <CourtMark />
        </span>
        <h1 className="mt-[15px] text-[39px]">arena.</h1>
        <Loading text="Preparando sua agenda…" />
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
