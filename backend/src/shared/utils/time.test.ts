import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addDays, isValidDate, parseTime, weekday } from "./time";

describe("time", () => {
  it("valida datas reais no formato AAAA-MM-DD", () => {
    assert.equal(isValidDate("2028-02-29"), true);
    assert.equal(isValidDate("2026-02-29"), false);
    assert.equal(isValidDate("2026-13-01"), false);
    assert.equal(isValidDate("01/12/2026"), false);
  });

  it("converte horários da grade de 30 minutos", () => {
    assert.equal(parseTime("07:30"), 450);
    assert.equal(parseTime("24:00", true), 1440);
    assert.throws(() => parseTime("07:15"));
    assert.throws(() => parseTime("24:00"));
  });

  it("soma dias atravessando meses e anos", () => {
    assert.equal(addDays("2026-12-30", 3), "2027-01-02");
    assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  });

  it("calcula o dia da semana", () => {
    assert.equal(weekday("2026-11-29"), 0);
    assert.equal(weekday("2026-11-28"), 6);
  });
});
