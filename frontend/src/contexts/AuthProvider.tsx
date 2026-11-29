import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SESSION_EXPIRED_EVENT } from "../services/api";
import * as authService from "../services/authService";
import type { Permissao } from "../constants/permissions";
import type { User } from "../types";

interface AuthContextData {
  user: User | null | undefined;
  can: (...permissions: Permissao[]) => boolean;
  signIn: (data: { email: string; password: string }) => Promise<void>;
  signUp: (data: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    authService.getMe().then(setUser).catch(() => setUser(null));
    const expire = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, expire);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expire);
  }, []);

  const signIn = useCallback(async (data: { email: string; password: string }) => {
    setUser(await authService.login(data));
  }, []);

  const signUp = useCallback(async (data: { name: string; email: string; password: string }) => {
    setUser(await authService.register(data));
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      can: (...permissions: Permissao[]) => permissions.every((permission) => user?.permissions.includes(permission) ?? false),
      signIn,
      signUp,
      signOut,
      setUser,
    }),
    [user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
