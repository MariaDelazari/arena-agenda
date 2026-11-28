import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { findCalendar, findDaySchedule, findWeekSchedule } from "../../../services/reservationService";
import type { DaySummary, Gym, GymDay, WeekDay } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { formatDate, formatWeekday } from "../../../utils/format";
import { addDays, addMonths, endOfMonth, isValidDate, startOfMonth, startOfWeek, today } from "../../../utils/time";
import { type Visao, visoes } from "../shared/interface";

const monthTitle = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

function rangeOf(visao: Visao, date: string): [string, string] {
  if (visao === "semana") return [startOfWeek(date), addDays(startOfWeek(date), 6)];
  if (visao === "mes") return [startOfMonth(date), endOfMonth(date)];
  return [date, date];
}

export function useAgendamentos() {
  const message = useAppMessage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const visaoParam = searchParams.get("visao") as Visao;
  const visao: Visao = visoes.some((item) => item.value === visaoParam) ? visaoParam : "dia";
  const dateParam = searchParams.get("data") ?? "";
  const date = isValidDate(dateParam) ? dateParam : today();
  const gymId = searchParams.get("ginasio") ?? "";
  const [from, to] = rangeOf(visao, date);
  const [fetchFrom, fetchTo] = visao === "mes" ? [startOfWeek(from), addDays(startOfWeek(to), 6)] : [from, to];

  const [gyms, setGyms] = useState<Gym[]>([]);
  const [dayGyms, setDayGyms] = useState<GymDay[]>([]);
  const [week, setWeek] = useState<WeekDay[]>([]);
  const [summary, setSummary] = useState<DaySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const weekGym = gyms.find((gym) => gym.id === gymId) ?? gyms[0];

  useEffect(() => {
    findGyms({ active: true })
      .then(setGyms)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os ginásios.")));
  }, [message]);

  useEffect(() => {
    if (visao === "lista" || (visao === "semana" && !weekGym)) return;
    setLoading(true);
    Promise.all([
      visao === "dia" ? findDaySchedule(date) : Promise.resolve([]),
      visao === "semana" ? findWeekSchedule(weekGym!.id, from) : Promise.resolve([]),
      findCalendar({ from: fetchFrom, to: fetchTo, gymId: visao === "semana" ? weekGym!.id : gymId || undefined }),
    ])
      .then(([day, weekDays, days]) => {
        setDayGyms(day);
        setWeek(weekDays);
        setSummary(days);
      })
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar a agenda.")))
      .finally(() => setLoading(false));
  }, [visao, date, from, fetchFrom, fetchTo, gymId, weekGym, message]);

  const update = (changes: Record<string, string>) => {
    const next = { visao, data: date, ginasio: gymId, ...changes };
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  };

  const step = (direction: 1 | -1) => {
    if (visao === "mes") return addMonths(date, direction);
    return addDays(date, direction * (visao === "semana" ? 7 : 1));
  };

  const title =
    visao === "dia" ? `${formatWeekday(date)}, ${formatDate(date)}` : visao === "semana" ? `${formatDate(from)} a ${formatDate(to)}` : monthTitle(date);

  const [currentFrom, currentTo] = rangeOf(visao, today());

  return {
    visao,
    date,
    gymId,
    gyms,
    weekGym,
    dayGyms: gymId ? dayGyms.filter((gym) => gym.gymId === gymId) : dayGyms,
    week,
    summary,
    periodSummary: summary.filter((day) => day.date >= from && day.date <= to),
    loading,
    title,
    isCurrentPeriod: from === currentFrom && to === currentTo,
    periodDays: (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1,
    handleVisaoChange: (value: Visao) => update({ visao: value }),
    handleGymChange: (value: string) => update({ ginasio: value }),
    handleDateChange: (value: string) => isValidDate(value) && update({ data: value }),
    handlePrevious: () => update({ data: step(-1) }),
    handleNext: () => update({ data: step(1) }),
    handleToday: () => update({ data: today() }),
    handleOpenDay: (value: string) => update({ visao: "dia", data: value }),
    handleBook: (bookGymId: string, bookDate: string, minute: number) =>
      navigate(`/agendamentos/novo?ginasio=${bookGymId}&data=${bookDate}&inicio=${minute}`),
    handleCreate: () => navigate("/agendamentos/novo"),
  };
}
