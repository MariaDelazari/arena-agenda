import type { DateException } from "../../domain/models/DateException";

export type IDateExceptionDto = Omit<DateException, "id">;
