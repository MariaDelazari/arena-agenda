import axios from "axios";

interface ApiErrorBody {
  message?: string;
  errors?: { path: string; message: string }[];
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return fallback;
  const data = error.response?.data;
  return data?.errors?.map((item) => item.message).join(" · ") || data?.message || fallback;
}
