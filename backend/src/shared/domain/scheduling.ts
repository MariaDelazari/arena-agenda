import { ensure } from "../errors/AppError";
import { isValidDate, localToEpoch } from "./time";
export type Window = { opens: number; closes: number };
export type Interval = {
  id: string;
  starts: number;
  ends: number;
  kind: "BOOKING" | "BLOCK";
};
export type Policy = {
  active: boolean;
  timezone: string;
  durations: number[];
  minLeadMinutes: number;
  maxLeadDays: number;
};
export type BookingInput = { date: string; starts: number; duration: number };
export function overlaps(
  a: { starts: number; ends: number },
  b: { starts: number; ends: number },
): boolean {
  return a.starts < b.ends && b.starts < a.ends;
}
export function validateInterval(starts: number, ends: number): void {
  ensure(
    Number.isInteger(starts) &&
      Number.isInteger(ends) &&
      starts % 30 === 0 &&
      ends % 30 === 0,
    "INVALID_TIME",
    "Início e término devem ter minutos 00 ou 30.",
  );
  ensure(
    starts >= 0 && ends <= 1440 && ends > starts,
    "INVALID_DURATION",
    "A duração deve ser positiva e terminar até 24:00.",
  );
}
export function validateWindows(windows: Window[]): void {
  windows.forEach((w) => validateInterval(w.opens, w.closes));
  for (let i = 0; i < windows.length; i++)
    for (let j = i + 1; j < windows.length; j++)
      ensure(
        !overlaps(
          { starts: windows[i].opens, ends: windows[i].closes },
          { starts: windows[j].opens, ends: windows[j].closes },
        ),
        "HOURS_OVERLAP",
        "Os períodos de funcionamento não podem se sobrepor.",
      );
}
export function validateBooking(
  input: BookingInput,
  policy: Policy,
  windows: Window[],
  occupied: Interval[],
  now: number,
  excludeId?: string,
): { ends: number; startEpoch: number; endEpoch: number } {
  ensure(isValidDate(input.date), "INVALID_DATE", "Escolha uma data válida.");
  const ends = input.starts + input.duration;
  validateInterval(input.starts, ends);
  ensure(policy.active, "GYM_INACTIVE", "Este ginásio está inativo.", 409);
  ensure(
    policy.durations.includes(input.duration),
    "INVALID_DURATION",
    "Esta duração não é permitida pelo ginásio.",
  );
  ensure(
    windows.some((w) => input.starts >= w.opens && ends <= w.closes),
    "OUTSIDE_HOURS",
    "O intervalo está fora do horário de funcionamento.",
    409,
  );
  const startEpoch = localToEpoch(input.date, input.starts, policy.timezone);
  const endEpoch = localToEpoch(input.date, ends, policy.timezone);
  ensure(
    endEpoch - startEpoch === input.duration * 60,
    "TIMEZONE_TRANSITION",
    "A reserva atravessa uma mudança de fuso. Escolha outro intervalo.",
  );
  ensure(
    startEpoch * 1000 >= now + policy.minLeadMinutes * 60000,
    "MIN_LEAD",
    "O horário não atende à antecedência mínima.",
    409,
  );
  ensure(
    startEpoch * 1000 <= now + policy.maxLeadDays * 86400000,
    "MAX_LEAD",
    "A data excede a antecedência máxima.",
    409,
  );
  const conflict = occupied.find(
    (o) => o.id !== excludeId && overlaps({ starts: input.starts, ends }, o),
  );
  ensure(
    !conflict,
    conflict?.kind === "BLOCK" ? "BLOCKED" : "SLOT_CONFLICT",
    conflict?.kind === "BLOCK"
      ? "O horário está bloqueado pela administração."
      : "Este horário já foi reservado. Escolha outro.",
    409,
  );
  return { ends, startEpoch, endEpoch };
}
