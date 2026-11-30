import { type ComponentType, lazy } from "react";

const RELOAD_KEY = "arena:page-reload";

export function lazyPage<T>(load: () => Promise<T>, name: keyof T) {
  return lazy(() =>
    load().then(
      (module) => {
        sessionStorage.removeItem(RELOAD_KEY);
        return { default: module[name] as ComponentType };
      },
      (error: unknown) => {
        if (sessionStorage.getItem(RELOAD_KEY)) throw error;
        sessionStorage.setItem(RELOAD_KEY, "1");
        window.location.reload();
        return new Promise<never>(() => {});
      },
    ),
  );
}
