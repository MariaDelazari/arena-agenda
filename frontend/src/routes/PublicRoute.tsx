import { Suspense } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthProvider";

export function PublicRoute() {
  const { user } = useAuth();

  if (user === undefined) return null;

  return user ? (
    <Navigate to="/" replace />
  ) : (
    <Suspense fallback={null}>
      <Outlet />
    </Suspense>
  );
}
