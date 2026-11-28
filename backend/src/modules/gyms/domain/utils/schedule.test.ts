import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "@/shared/errors/AppError";
import { overlaps, validateInterval, validateWindows, windowsForDate } from "./schedule";

const rejectsWith = (fn: () => void, code: string) => assert.throws(fn, (error) => error instanceof AppError && error.code === code);

describe("overlaps", () => {
  it("detecta intervalos sobrepostos", () => {
    assert.equal(overlaps({ starts: 480, ends: 600 }, { starts: 540, ends: 660 }), true);
  });

  it("considera livres os intervalos que apenas se encostam", () => {
    assert.equal(overlaps({ starts: 480, ends: 540 }, { starts: 540, ends: 600 }), false);
  });
});

describe("validateInterval", () => {
  it("aceita intervalos na grade de 30 minutos", () => {
    assert.doesNotThrow(() => validateInterval(480, 1440));
  });

  it("recusa minutos fora da grade", () => {
    rejectsWith(() => validateInterval(485, 540), "INVALID_TIME");
  });

  it("recusa término antes do início ou depois de 24:00", () => {
    rejectsWith(() => validateInterval(600, 540), "INVALID_DURATION");
    rejectsWith(() => validateInterval(1410, 1470), "INVALID_DURATION");
  });
});

describe("validateWindows", () => {
  it("aceita períodos separados no mesmo dia", () => {
    assert.doesNotThrow(() => validateWindows([{ opens: 420, closes: 720 }, { opens: 780, closes: 1320 }]));
  });

  it("recusa períodos sobrepostos", () => {
    rejectsWith(() => validateWindows([{ opens: 420, closes: 720 }, { opens: 690, closes: 900 }]), "HOURS_OVERLAP");
  });
});

describe("windowsForDate", () => {
  const weeklyHours = [
    { weekday: 1, opens: 780, closes: 1320 },
    { weekday: 1, opens: 420, closes: 720 },
    { weekday: 2, opens: 480, closes: 1080 },
  ];

  it("usa o funcionamento semanal do dia, em ordem de abertura", () => {
    assert.deepEqual(windowsForDate("2026-11-30", weeklyHours), [
      { opens: 420, closes: 720 },
      { opens: 780, closes: 1320 },
    ]);
  });

  it("retorna vazio quando o dia não tem funcionamento", () => {
    assert.deepEqual(windowsForDate("2026-11-29", weeklyHours), []);
  });

  it("dá prioridade à exceção da data", () => {
    assert.deepEqual(windowsForDate("2026-11-30", weeklyHours, { closed: false, opens: 600, closes: 900 }), [{ opens: 600, closes: 900 }]);
    assert.deepEqual(windowsForDate("2026-11-30", weeklyHours, { closed: true, opens: null, closes: null }), []);
  });
});
