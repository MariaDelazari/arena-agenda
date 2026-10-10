export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method: options.method ?? "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal: options.signal,
    headers: { "Content-Type": "application/json", "X-Arena-Request": "1" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const result = (await response.json()) as {
    data: T;
    error?: { code: string; message: string };
  };
  if (!response.ok)
    throw new ApiError(
      result.error?.code ?? "HTTP_ERROR",
      result.error?.message ?? "Não foi possível concluir a operação.",
      response.status,
    );
  return result.data;
}
export function messageOf(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Não foi possível concluir. Tente novamente.";
}
