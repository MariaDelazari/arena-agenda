import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toInstant } from "@/shared/utils/time";
import { ReservationKind } from "../enums/ReservationKind";
import { computeSlots } from "./slots";

const policy = { active: true, durations: [60], minLeadMinutes: 0, maxLeadDays: 60 };
const now = toInstant("2026-11-28", 600);

describe("computeSlots", () => {
  it("marca como livres apenas os horários que cabem no funcionamento", () => {
    const slots = computeSlots("2026-12-01", 60, policy, [{ opens: 480, closes: 600 }], [], now);
    assert.deepEqual(
      slots.filter((slot) => slot.state === "available").map((slot) => slot.minute),
      [480, 510, 540],
    );
  });

  it("diferencia horários reservados e bloqueados", () => {
    const occupied = [
      { id: "1", starts: 480, ends: 540, kind: ReservationKind.BOOKING },
      { id: "2", starts: 540, ends: 600, kind: ReservationKind.BLOCK },
    ];
    const slots = computeSlots("2026-12-01", 60, policy, [{ opens: 480, closes: 660 }], occupied, now);
    const stateAt = (minute: number) => slots.find((slot) => slot.minute === minute)!.state;
    assert.equal(stateAt(480), "occupied");
    assert.equal(stateAt(540), "blocked");
    assert.equal(stateAt(600), "available");
  });
});
