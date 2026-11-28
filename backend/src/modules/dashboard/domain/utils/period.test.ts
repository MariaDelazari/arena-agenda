import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculatePeriod, fillDays, listDates } from "./period";

describe("period", () => {
  it("calcula a semana seguinte e os 7 dias anteriores", () => {
    const period = calculatePeriod(new Date(2026, 11, 30, 10));
    assert.deepEqual(period, {
      today: "2026-12-30",
      weekEnd: "2027-01-05",
      previousStart: "2026-12-23",
      previousEnd: "2026-12-29",
      noticesEnd: "2027-01-12",
    });
  });

  it("lista as datas do intervalo, inclusive", () => {
    assert.deepEqual(listDates("2026-02-27", "2026-03-02"), ["2026-02-27", "2026-02-28", "2026-03-01", "2026-03-02"]);
  });

  it("preenche com zero os dias sem reservas", () => {
    assert.deepEqual(fillDays("2026-12-01", "2026-12-03", [{ date: "2026-12-02", count: 4 }]), [
      { date: "2026-12-01", count: 0 },
      { date: "2026-12-02", count: 4 },
      { date: "2026-12-03", count: 0 },
    ]);
  });
});
