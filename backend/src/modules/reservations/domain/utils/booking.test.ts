import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "@/shared/errors/AppError";
import { toInstant } from "@/shared/utils/time";
import { ReservationKind } from "../enums/ReservationKind";
import type { Reservation } from "../models/Reservation";
import { assertCanChangeReservation, type BookingPolicy, validateBooking } from "./booking";

const policy: BookingPolicy = { active: true, durations: [60, 90], minLeadMinutes: 1440, maxLeadDays: 60 };
const windows = [{ opens: 480, closes: 1320 }];
const now = toInstant("2026-11-28", 600);
const date = "2026-12-01";

const book = (overrides: Partial<{ date: string; starts: number; duration: number }> = {}, options: { policy?: BookingPolicy; occupied?: Parameters<typeof validateBooking>[3] } = {}) =>
  validateBooking({ date, starts: 600, duration: 60, ...overrides }, options.policy ?? policy, windows, options.occupied ?? [], now);

const rejectsWith = (fn: () => void, code: string) => assert.throws(fn, (error) => error instanceof AppError && error.code === code);

describe("validateBooking", () => {
  it("aceita uma reserva válida e calcula o término", () => {
    const result = book();
    assert.equal(result.ends, 660);
    assert.deepEqual(result.startsAt, toInstant(date, 600));
  });

  it("recusa data inexistente", () => {
    rejectsWith(() => book({ date: "2026-02-30" }), "INVALID_DATE");
  });

  it("recusa ginásio inativo e duração não permitida", () => {
    rejectsWith(() => book({}, { policy: { ...policy, active: false } }), "GYM_INACTIVE");
    rejectsWith(() => book({ duration: 120 }), "INVALID_DURATION");
  });

  it("recusa horário fora do funcionamento", () => {
    rejectsWith(() => book({ starts: 1290 }), "OUTSIDE_HOURS");
  });

  it("respeita as antecedências mínima e máxima", () => {
    rejectsWith(() => book({ date: "2026-11-29", starts: 540 }), "MIN_LEAD");
    rejectsWith(() => book({ date: "2027-02-01" }), "MAX_LEAD");
  });

  it("diferencia bloqueio de reserva existente", () => {
    const occupied = (kind: ReservationKind) => [{ id: "1", starts: 630, ends: 690, kind }];
    rejectsWith(() => book({}, { occupied: occupied(ReservationKind.BLOCK) }), "BLOCKED");
    rejectsWith(() => book({}, { occupied: occupied(ReservationKind.BOOKING) }), "SLOT_CONFLICT");
  });

  it("permite reservar logo após outra reserva", () => {
    assert.doesNotThrow(() => book({}, { occupied: [{ id: "1", starts: 540, ends: 600, kind: ReservationKind.BOOKING }] }));
  });
});

describe("assertCanChangeReservation", () => {
  const reservation = (minutesFromNow: number) =>
    ({ startsAt: new Date(now.getTime() + minutesFromNow * 60_000), gym: { cancelLeadMinutes: 120 } }) as Reservation;
  const conflict = (fn: () => void) => assert.throws(fn, (error) => error instanceof AppError && error.statusCode === 409);

  it("permite alterar antes do prazo de cancelamento", () => {
    assert.doesNotThrow(() => assertCanChangeReservation(reservation(180), false, now.getTime()));
  });

  it("bloqueia usuário dentro do prazo, mas não o administrador", () => {
    conflict(() => assertCanChangeReservation(reservation(60), false, now.getTime()));
    assert.doesNotThrow(() => assertCanChangeReservation(reservation(60), true, now.getTime()));
  });

  it("bloqueia qualquer pessoa depois que a reserva começou", () => {
    conflict(() => assertCanChangeReservation(reservation(0), true, now.getTime()));
  });
});
