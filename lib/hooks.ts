"use client";
import { useCallback, useEffect, useState } from "react";
import { api, messageOf } from "./api";
export function useResource<T>(path: string | null) {
  const [revision, setRevision] = useState(0);
  const key = `${path}|${revision}`;
  const [result, setResult] = useState<{
    key: string;
    path: string;
    data?: T;
    error?: string;
  }>({ key: "", path: "" });
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, path, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ key, path, error: messageOf(error) });
      });
    return () => controller.abort();
  }, [path, key]);
  const refresh = useCallback(() => setRevision((v) => v + 1), []);
  return {
    data: result.path === path ? result.data : undefined,
    error: result.key === key ? result.error : undefined,
    loading: !!path && result.key !== key,
    refresh,
  };
}
