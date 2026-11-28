import type { DateException } from "@/modules/gyms/domain/models/DateException";

export type IDateExceptionDto = Omit<DateException, "id">;
