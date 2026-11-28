import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { findWeekSchedule } from "../../../services/reservationService";
import type { Gym, WeekDay } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { addDays, startOfWeek, toLocalDate, today } from "../../../utils/time";
import type { CellState } from "../shared/interface";

export function useAgenda() {
  const message = useAppMessage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [days, setDays] = useState<WeekDay[]>([]);
  const [loading, setLoading] = useState(true);
  const weekStart = startOfWeek(searchParams.get("semana") ?? today());
  const gym = gyms.find((item) => item.id === searchParams.get("ginasio")) ?? gyms[0];

  useEffect(() => {
    findGyms({ active: true })
      .then((found) => {
        setGyms(found);
        if (!found.length) setLoading(false);
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar os ginásios."));
        setLoading(false);
      });
  }, [message]);

  useEffect(() => {
    if (!gym) return;
    setLoading(true);
    findWeekSchedule(gym.id, weekStart)
      .then(setDays)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar a agenda.")))
      .finally(() => setLoading(false));
  }, [gym, weekStart, message]);

  const rows = useMemo(() => {
    const windows = days.flatMap((day) => day.hours);
    if (!windows.length) return [];
    const first = Math.min(...windows.map((window) => window.opens));
    const last = Math.max(...windows.map((window) => window.closes));
    return Array.from({ length: (last - first) / 30 }, (_, index) => first + index * 30);
  }, [days]);

  const cellState = (day: WeekDay, minute: number): CellState => {
    if (!day.hours.some((window) => minute >= window.opens && minute < window.closes)) return "closed";
    const occupied = day.occupied.find((item) => minute >= item.starts && minute < item.ends);
    if (occupied) return occupied.kind === "BLOCK" ? "blocked" : occupied.mine ? "mine" : "occupied";
    const startsAt = toLocalDate(day.date, minute).getTime();
    const now = Date.now();
    const tooSoon = startsAt < now + gym!.minLeadMinutes * 60_000;
    const tooLate = startsAt > now + gym!.maxLeadDays * 86_400_000;
    return tooSoon || tooLate ? "unavailable" : "available";
  };

  const update = (changes: Record<string, string>) => setSearchParams({ ginasio: gym?.id ?? "", semana: weekStart, ...changes });

  return {
    gyms,
    gym,
    days,
    rows,
    loading,
    weekStart,
    weekEnd: addDays(weekStart, 6),
    cellState,
    handleGymChange: (id: string) => update({ ginasio: id }),
    handleWeekChange: (offset: number) => update({ semana: offset ? addDays(weekStart, offset) : today() }),
    handleBook: (date: string, minute: number) => navigate(`/reservas/nova?ginasio=${gym!.id}&data=${date}&inicio=${minute}`),
  };
}
